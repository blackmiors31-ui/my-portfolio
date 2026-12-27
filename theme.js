(function(){
 var css='body.blue{background:#0b1f3a!important;color:#fff}.blue .bar,.blue nav,.blue header,.blue .card,.blue .item,.blue details,.blue #bar,.blue section:not(#home):not(#profile):not(#settings):not(#notifs){background:#12305a!important}.blue .tabs{background:transparent!important}.blue input,.blue textarea,.blue select,.blue .m,.blue .card button,.blue .tabs button{background:#1d4478!important;color:#fff!important}.blue nav i,.blue .bar button,.blue button.red,.blue .card button.red,.blue .tabs button.on,.blue .tag,.blue .m.me,.blue #rb,.blue #up,.blue #in,.blue #go,.blue #out,.blue #psave{background:#1877f2!important;color:#fff!important}.blue a{color:#8cc4ff}.blue nav a,.blue a.item{color:#fff}';
 var s=document.createElement('style');s.textContent=css;document.head.appendChild(s);
 try{if(localStorage.getItem('mode')==='blue')document.body.classList.add('blue')}catch(e){}
})();
try{var z=localStorage.getItem('fs');if(z)document.body.style.zoom=z}catch(e){}
(function(){
 var page=location.pathname.split('/').pop();
 if(page==='help.html')return;
 setTimeout(function(){
  var token=null;try{token=JSON.parse(localStorage.getItem('sb-kohziblxbigdheucxacl-auth-token')).access_token}catch(e){}
  var K='sb_publishable_D7bzV5ZQvJWQNvQWE_EwaA_TgCgYaIB',h={apikey:K,'Content-Type':'application/json'};if(token)h.Authorization='Bearer '+token;
  fetch('https://kohziblxbigdheucxacl.supabase.co/rest/v1/rpc/site_open',{method:'POST',headers:h,body:'{}'}).then(function(r){return r.json()}).then(function(open){
   if(open===true)return;
   var o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#18191a;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:20px;font-family:Arial,sans-serif';
   o.innerHTML='<h2>MIOR BOOK is closed</h2><p>This site is private at the moment.</p>';
   var b=document.createElement('button');b.textContent='Owner log in';b.style.cssText='padding:12px 20px;border:0;border-radius:30px;background:#e41e3f;color:#fff;font:inherit';
   b.onclick=function(){if(page===''||page==='index.html'){o.remove();location.hash='settings'}else location.href='index.html#settings'};
   if(!((page===''||page==='index.html')&&location.hash==='#settings')){o.appendChild(b);document.body.appendChild(o)}
  }).catch(function(){});
 },1500);
})();
(function(){
 var page=location.pathname.split('/').pop(),to=new URLSearchParams(location.search).get('to'),num='';
 if(page==='messages.html'&&to&&window.db){window.db.from('profiles').select('links').eq('id',to).maybeSingle().then(function(r){var n=r.data&&r.data.links&&r.data.links.whatsapp;if(/^\+\d{8,15}$/.test(n||''))num=n})}
 function sheet(){
  var o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:100;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center';
  var box=document.createElement('div');box.style.cssText='background:#242526;width:100%;max-width:600px;border-radius:18px 18px 0 0;padding:18px 10px 30px;display:flex;justify-content:space-around;text-align:center;font-family:Arial,sans-serif';
  [['\uD83D\uDCAC','MIOR chat','#e41e3f',page==='messages.html'?'':'messages.html'],['\u2709\uFE0F','SMS','#1877f2','sms.html?n='+encodeURIComponent(num)],['\uD83D\uDCDE','WhatsApp','#25d366',num?'https://wa.me/'+num.slice(1):'https://wa.me/?text=Hi']].forEach(function(x){
   var a=document.createElement('a');a.style.cssText='color:#fff;text-decoration:none;font-size:13px';
   var i=document.createElement('div');i.textContent=x[0];i.style.cssText='width:60px;height:60px;line-height:60px;border-radius:50%;margin:0 auto 6px;font-size:28px;background:'+x[2];
   a.appendChild(i);a.appendChild(document.createTextNode(x[1]));a.href=x[3]||'#';
   a.onclick=function(e){if(!x[3])e.preventDefault();setTimeout(function(){o.remove()},100)};box.appendChild(a);
  });
  o.onclick=function(e){if(e.target===o)o.remove()};o.appendChild(box);document.body.appendChild(o);
 }
 var c=document.getElementById('c');
 if(c&&(page===''||page==='index.html')){
  var t=null,held=false;c.style.webkitTouchCallout='none';c.style.userSelect='none';
  c.addEventListener('touchstart',function(){held=false;t=setTimeout(function(){held=true;sheet()},500)},{passive:true});
  ['touchend','touchmove','touchcancel'].forEach(function(n){c.addEventListener(n,function(){clearTimeout(t)},{passive:true})});
  c.addEventListener('contextmenu',function(e){e.preventDefault();if(!held){clearTimeout(t);held=true;sheet()}});
  c.addEventListener('click',function(e){if(held){e.preventDefault();held=false}});
 }
 if(page==='messages.html'&&to){
  var h=document.querySelector('header');
  if(h){var b=document.createElement('button');b.textContent='\u21C4';b.setAttribute('aria-label','Switch to SMS or WhatsApp');b.onclick=sheet;h.appendChild(b)}
 }
})();
(function(){
 var ny={'Home':'Kwathu','Groups':'Magulu','Shop':'Msika','Chat':'Macheza','Photos':'Zithunzi','Services':'Ntchito','Settings':'Zosintha','Post':'Ikani','Log in':'Lowani','Log out':'Tulukani','Create account':'Tsegulani akaunti','Notifications':'Zidziwitso','Follow':'Tsatirani','Following':'Otsatidwa','For you':'Zanu','Saved':'Zosungidwa','Save':'Sungani','Share':'Gawanani','Send':'Tumizani','Accept':'Vomerezani','Reject':'Kanani','Add friend':'Onjezani bwenzi','Message':'Uthenga','Messages':'Mauthenga','Marketplace':'Msika','Communities':'Magulu','Invite people':'Itanani anthu','Save profile':'Sungani mbiri','Delete post':'Fufutani','Edit text':'Sinthani mawu','Photo':'Chithunzi'};
 var holders={"What's on your mind?":'Mukuganiza chiyani?','Write a comment':'Lembani ndemanga','Write a message':'Lembani uthenga','Your name (for new accounts)':'Dzina lanu (akaunti yatsopano)'};
 var lang='en';try{lang=localStorage.getItem('lang')||'en'}catch(e){}
 var sel=document.getElementById('lang');if(sel){sel.value=lang;sel.onchange=function(){try{localStorage.setItem('lang',sel.value)}catch(e){}location.reload()}}
 if(lang==='ny'){
  var run=function(){
   var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
   while((n=w.nextNode())){var p=n.parentNode;if(!p||!/^(BUTTON|SMALL|H2|H3|LABEL|SUMMARY|B)$/.test(p.tagName))continue;if(p.closest('#feed .card p,.who,.m'))continue;var k=n.nodeValue.trim();if(ny.hasOwnProperty(k))n.nodeValue=n.nodeValue.replace(k,ny[k])}
   document.querySelectorAll('input[placeholder],textarea[placeholder]').forEach(function(i){if(holders.hasOwnProperty(i.placeholder))i.placeholder=holders[i.placeholder]});
  };
  run();var t=null;new MutationObserver(function(){clearTimeout(t);t=setTimeout(run,100)}).observe(document.body,{childList:true,subtree:true});
 }
 function ping(){if(window.db&&!document.hidden)window.db.auth.getSession().then(function(s){if(s.data.session)window.db.rpc('ping').then(function(){})})}
 setTimeout(ping,2000);setInterval(ping,60000);
 var to=new URLSearchParams(location.search).get('to');
 if(location.pathname.split('/').pop()==='messages.html'&&to&&window.db){
  var show=function(){window.db.rpc('last_seen',{uid:to}).then(function(r){var h=document.getElementById('title');if(!h)return;var e=document.getElementById('lastseen');if(!e){e=document.createElement('small');e.id='lastseen';e.style.cssText='display:block;font-weight:normal;font-size:12px;opacity:.7';h.appendChild(e)}e.textContent=!r.data?'':(Date.now()-new Date(r.data)<150000?'Online':'Last seen '+new Date(r.data).toLocaleString())})};
  setTimeout(show,2500);setInterval(show,60000);
 }
})();
if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(function(){})}
(function(){
 var page=location.pathname.split('/').pop(),t=null;
 if(['messages.html','market.html','groups.html','ads.html','creator.html'].indexOf(page)<0)return;
 try{t=localStorage.getItem('sb-kohziblxbigdheucxacl-auth-token')}catch(e){}
 if(!t)location.replace('index.html#settings');
})();
(function(){
 function key(){return 'pos:'+location.pathname+location.search+location.hash}
 var saved=null;try{saved=JSON.parse(sessionStorage.getItem(key()))}catch(e){}
 var touched=false;['touchstart','wheel','keydown'].forEach(function(n){window.addEventListener(n,function(){touched=true},{passive:true,once:true})});
 function save(){try{var open=[];document.querySelectorAll('details').forEach(function(d,i){if(d.open)open.push(i)});sessionStorage.setItem(key(),JSON.stringify({y:window.scrollY,open:open}))}catch(e){}}
 window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',function(){if(document.hidden)save()});
 if(saved){[300,900,1800,3200].forEach(function(t){setTimeout(function(){if(touched)return;var all=document.querySelectorAll('details');(saved.open||[]).forEach(function(i){if(all[i])all[i].open=true});window.scrollTo(0,saved.y||0)},t)})}
 var tabs=['t1','t2','t3'];
 if(document.getElementById('t1')){
  tabs.forEach(function(id){document.getElementById(id).addEventListener('click',function(){try{sessionStorage.setItem('feedtab',id)}catch(e){}})});
  var last=null;try{last=sessionStorage.getItem('feedtab')}catch(e){}
  if(last&&last!=='t1')setTimeout(function(){var b=document.getElementById(last);if(b)b.click()},1200);
 }
})();
