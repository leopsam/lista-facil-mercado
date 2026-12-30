// Always use the live site and API. Never cache purchases or replay writes.
self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});
self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET" || event.request.mode !== "navigate") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;
  event.respondWith(fetch(event.request).catch(() => new Response(
    '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lista Fácil Mercado</title><style>body{background:#101218;color:#f0f2f6;font:16px system-ui;padding:2rem;max-width:32rem;margin:auto}a{color:#a4b7ff}</style><h1>Sem conexão</h1><p>Conecte-se à internet para abrir a lista compartilhada.</p><p><a href="/">Tentar novamente</a></p></html>',
    { status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } }
  )));
});
