// Keep redirects separate so ordinary HTTPS assets can bypass Worker execution.
const redirect = {
  fetch(request) {
    const url = new URL(request.url);
    if (!["www.mains.dev", "mains.dev"].includes(url.hostname) ||
        (url.hostname === "mains.dev" && url.protocol === "https:")) {
      return new Response(null, { status: 404 });
    }
    url.protocol = "https:";
    url.host = "mains.dev";
    url.port = "";
    return new Response(null, {
      status: 301,
      headers: {
        Location: url.toString(),
        "Strict-Transport-Security": "max-age=31536000",
      },
    });
  },
};

export default redirect;
