// Minimal network-first service worker: enables installability; data lives in Supabase.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate") return;
  event.respondWith(
    fetch(event.request).catch(async () => {
      const cached = await caches.match(event.request);
      return (
        cached ||
        new Response(
          "<meta name='viewport' content='width=device-width'><body style='background:#10101c;color:#eee;font-family:system-ui;display:grid;place-items:center;height:100vh'><p>You're offline. Reconnect to load your budget.</p></body>",
          { headers: { "Content-Type": "text/html" } }
        )
      );
    })
  );
});
