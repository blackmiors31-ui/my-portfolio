var C='mior-pages-v2';
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(['sms.html','offline.html'])}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',function(e){
 var u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin)return;
 var page=u.pathname.split('/').pop();
 if(page==='sms.html'||page==='offline.html'){
  e.respondWith(fetch(e.request).then(function(r){var copy=r.clone();if(r.ok)caches.open(C).then(function(c){c.put(page,copy)});return r}).catch(function(){return caches.match(page,{ignoreSearch:true})}));
 }else if(e.request.mode==='navigate'){
  e.respondWith(fetch(e.request).catch(function(){return Response.redirect('offline.html')}));
 }
});
