// 교사 페이지 알림 담당 (페이지가 닫혀 있어도 동작해요)
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
// 통신이 느리거나 끊겨도 바로가기가 열리게 화면 파일만 보관해요 (학생 기록은 보관하지 않아요)
const CACHE = "gj-teacher-1";
const keep = async (req, res) => { if (res.ok) await (await caches.open(CACHE)).put(req, res.clone()); return res; };
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  if (u.origin === "https://www.gstatic.com" && u.pathname.startsWith("/firebasejs/"))
    e.respondWith(caches.match(e.request).then(c => c || fetch(e.request).then(r => keep(e.request, r))));
  else if (u.origin === self.location.origin && (u.origin + u.pathname) === self.registration.scope) {
    const id = u.origin + u.pathname; // 연결 코드가 붙은 주소는 코드 없이 보관
    e.respondWith(fetch(id, { cache: "no-cache" }).then(r => keep(id, r)).catch(async err => { const c = await caches.match(id); if (c) return c; throw err; }));
  }
});
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) {}
  e.waitUntil(self.registration.showNotification(d.title || "참 잘했어요!", {
    body: d.body || "새 소식이 도착했어요", icon: "t-icon-192.png", tag: d.tag || "goodjob-teacher", renotify: true, lang: "ko",
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const w = wins.find(c => c.url.split(/[?#]/)[0] === self.registration.scope);
    return w ? w.focus() : self.clients.openWindow(self.registration.scope);
  })());
});
