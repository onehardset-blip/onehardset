/* Service worker: notifications only, no caching, so deploys show up as usual */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data.json(); } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.title || "ONEHARDSET", {
    body: d.body || "",
    icon: "/favicon-192.png",
    badge: "/favicon-192.png",
    tag: d.tag || "ohs",
    dir: d.lang === "en" ? "ltr" : "rtl",
    lang: d.lang || "ar",
    data: { url: "/" }
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(all =>
    all.length ? all[0].focus() : self.clients.openWindow("/")));
});
