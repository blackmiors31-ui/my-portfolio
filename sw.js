var C='mior-sms-v1';
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.add('sms.html')}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',function(e){
 var u=new URL(e.request.url);
 if(e.request.method!=='GET'||!u.pathname.endsWith('/sms.html'))return;
 e.respondWith(fetch(e.request).then(function(r){var copy=r.clone();if(r.ok)caches.open(C).then(function(c){c.put('sms.html',copy)});return r}).catch(function(){return caches.match('sms.html',{ignoreSearch:true})}));
});
