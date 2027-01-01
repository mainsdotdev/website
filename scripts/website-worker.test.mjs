import assert from "node:assert/strict";
import test from "node:test";
import website from "./website-worker.mjs";
import redirect from "./website-redirect.mjs";

const site = "https://mains.dev";
const clip = "0123456789";
function video(headers, method = "GET") {
  const request = new Request(site + "/demo.mp4", { headers, method });
  return website.fetch(request, {
    ASSETS: {
      fetch: () => new Response(method === "HEAD" ? null : clip, {
        headers: { "Content-Type": "video/mp4", ETag: '"v1"', "Content-Length": String(clip.length) },
      }),
    },
  });
}

test("video seeking supports bounded, open and suffix byte ranges", async () => {
  for (const [range, body, offset] of [
    ["0-1", "01", "0-1"], ["7-", "789", "7-9"], ["-2", "89", "8-9"], ["9-14", "9", "9-9"],
  ]) {
    const response = await video({ Range: "bytes=" + range, "If-Range": '"v1"' });
    assert.equal(response.status, 206);
    assert.equal(response.headers.get("Content-Range"), "bytes " + offset + "/10");
    assert.equal(await response.text(), body);
  }
});

test("unsatisfiable ranges return 416 and stale validators return the full clip", async () => {
  const failed = await video({ Range: "bytes=10-" });
  assert.equal(failed.status, 416);
  assert.equal(failed.headers.get("Content-Range"), "bytes */10");
  const fallback = await video({ Range: "bytes=0-1", "If-Range": '"old"' });
  assert.equal(fallback.status, 200);
  assert.equal(await fallback.text(), clip);
  const head = await video({}, "HEAD");
  assert.equal(head.headers.get("Accept-Ranges"), "bytes");
  assert.equal(head.body, null);
});

test("old Next.js image URLs can only resolve to local images", async () => {
  const urls = [];
  const env = {
    ASSETS: {
      fetch(request) {
        urls.push(request.url);
        return new Response("image", { headers: { "Content-Type": "image/png" } });
      },
    },
  };
  const request = (src) => new Request(site + "/_next/image?w=640&url=" + encodeURIComponent(src));
  for (const src of ["https://example.com/a.png", "//example.com/a.png", "/index.html", "/a.js"]) {
    assert.equal((await website.fetch(request(src), env)).status, 404);
  }
  assert.equal((await website.fetch(request("/demos/example.png"), env)).status, 200);
  assert.deepEqual(urls, [site + "/demos/example.png"]);
});

test("HTTP and www redirect once with the path and query intact", () => {
  for (const origin of ["http://www.mains.dev", "https://www.mains.dev", "http://mains.dev"]) {
    for (const path of ["/", "/atlas?a=1&b=%C3%87", "//example.com/path"]) {
      const response = redirect.fetch(new Request(origin + path));
      assert.equal(response.status, 301);
      assert.equal(response.headers.get("Location"), site + path);
    }
  }
  for (const origin of [site, "https://example.com"]) {
    assert.equal(redirect.fetch(new Request(origin)).status, 404);
  }
});
