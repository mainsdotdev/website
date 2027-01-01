// A page opened before the migration may still lazy-load an optimized image.
// Serve only local images from this deployment, without fetching user URLs.
async function previousImage(request, assets, url) {
  const source = url.searchParams.get("url") ?? "";
  if (!/^\/(?!\/)[^?#\\]+\.(?:avif|jpe?g|png|webp)$/i.test(source)) {
    return new Response(null, { status: 404 });
  }
  url.pathname = source;
  url.search = "";
  const image = await assets.fetch(new Request(url, request));
  if (image.status === 200 && !image.headers.get("Content-Type")?.startsWith("image/")) {
    return new Response(null, { status: 404 });
  }
  return image;
}

// Only short clips and the old Next.js image endpoint need custom handling.
const websiteWorker = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/_next/image") return previousImage(request, env.ASSETS, url);

    const asset = await env.ASSETS.fetch(request);
    if (asset.status !== 200 || !asset.headers.get("Content-Type")?.startsWith("video/mp4")) {
      return asset;
    }

    const headers = new Headers(asset.headers);
    headers.set("Accept-Ranges", "bytes");
    const range = /^bytes=(\d*)-(\d*)$/i.exec(request.headers.get("Range") ?? "");
    const validator = request.headers.get("If-Range");
    // Clients can retry unsupported multi-range requests using the full response.
    if (request.method !== "GET" || !range || (!range[1] && !range[2]) ||
        (validator !== null && validator !== headers.get("ETag"))) {
      return new Response(asset.body, { headers });
    }

    const clip = await asset.blob();
    const size = clip.size;
    const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    headers.delete("Content-Length");
    if (start > end) {
      headers.set("Content-Range", `bytes */${size}`);
      return new Response(null, { status: 416, headers });
    }

    headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
    return new Response(clip.slice(start, end + 1), { status: 206, headers });
  },
};

export default websiteWorker;
