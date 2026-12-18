/* عامل خدمة تطبيق منظومة مراسلات مكتب العميد */
importScripts('config.js');
var DM = self.DM || {}, KEY = new URL(self.location.href).searchParams.get('k') || '';
var CACHE = 'dm-shell-' + (DM.v || '1'), SHELL = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'icon-192.png', 'badge-96.png'];
self.addEventListener('install', function(e){ e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(SHELL); }).catch(function(){})); self.skipWaiting(); });
self.addEventListener('activate', function(e){ e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); })); }).then(function(){ return self.clients.claim(); })); });
self.addEventListener('fetch', function(e){
  var u = new URL(e.request.url);
  if(e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  e.respondWith(fetch(e.request).then(function(r){ var c = r.clone(); caches.open(CACHE).then(function(x){ x.put(e.request, c); }); return r; })
    .catch(function(){ return caches.match(e.request, { ignoreSearch: true }).then(function(r){ return r || caches.match('index.html'); }); }));
});
var OPT = { icon: 'icon-192.png', badge: 'badge-96.png', dir: 'rtl', lang: 'ar', vibrate: [120, 60, 120] };
function show(title, body, open, tag){ return self.registration.showNotification(title, Object.assign({ body: body, tag: tag || 'dm', renotify: true, data: { open: open || '' } }, OPT)); }
self.addEventListener('push', function(e){
  e.waitUntil(fetch(DM.exec + '?push=pull&k=' + encodeURIComponent(KEY)).then(function(r){ return r.json(); }).catch(function(){ return { items: [] }; }).then(function(j){
    var it = (j && j.items) || [];
    if(!it.length) return show('منظومة مراسلات مكتب العميد', 'لديك تحديث جديد في المنظومة', '', 'dm');
    if(it.length > 3) return show('لديك ' + it.length + ' تنبيهات جديدة', it.slice(0, 4).map(function(x){ return '• ' + x.title + (x.body ? ': ' + x.body : ''); }).join('\n'), '', 'dm-many');
    return Promise.all(it.map(function(x){ return show(x.title, x.body, x.open, 'dm-' + (x.open || x.id)); }));
  }));
});
self.addEventListener('notificationclick', function(e){
  e.notification.close();
  var open = (e.notification.data && e.notification.data.open) || '', url = new URL('./', self.registration.scope);
  if(open) url.searchParams.set('open', open);
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(cs){
    for(var i = 0; i < cs.length; i++){ if(cs[i].url.indexOf(self.registration.scope) === 0){ if(open) cs[i].postMessage({ dm: 'open', open: open }); return cs[i].focus(); } }
    return self.clients.openWindow(url.href);
  }));
});
