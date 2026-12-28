// Only handle document navigations in this installation. Keep the live site
// network-first, including GitHub Pages' 404 entry point for activity URLs.
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.mode !== "navigate" || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(
    fetch(request).catch(() => {
      const ko = self.navigator.language.startsWith("ko");
      const title = ko ? "인터넷에 연결해 주세요" : "Connect to the internet";
      return new Response(
        `<!doctype html><html lang="${ko ? "ko" : "en"}"><meta charset="utf-8">
         <meta name="viewport" content="width=device-width, initial-scale=1">
         <title>${title}</title><body style="font:1.1rem system-ui;text-align:center;padding:20vh 1em;background:#fffaf2;color:#164851">
         <h1>${title}</h1><a href="">${ko ? "다시 시도" : "Try again"}</a></body></html>`,
        { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } },
      );
    }),
  );
});
