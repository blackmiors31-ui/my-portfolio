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
