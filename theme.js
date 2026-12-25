(function(){
 var css='body.blue{background:#0b1f3a!important;color:#fff}.blue .bar,.blue nav,.blue header,.blue .card,.blue .item,.blue details,.blue #bar,.blue section:not(#home):not(#profile):not(#settings):not(#notifs){background:#12305a!important}.blue .tabs{background:transparent!important}.blue input,.blue textarea,.blue select,.blue .m,.blue .card button,.blue .tabs button{background:#1d4478!important;color:#fff!important}.blue nav i,.blue .bar button,.blue button.red,.blue .card button.red,.blue .tabs button.on,.blue .tag,.blue .m.me,.blue #rb,.blue #up,.blue #in,.blue #go,.blue #out,.blue #psave{background:#1877f2!important;color:#fff!important}.blue a{color:#8cc4ff}.blue nav a,.blue a.item{color:#fff}';
 var s=document.createElement('style');s.textContent=css;document.head.appendChild(s);
 try{if(localStorage.getItem('mode')==='blue')document.body.classList.add('blue')}catch(e){}
})();
try{var z=localStorage.getItem('fs');if(z)document.body.style.zoom=z}catch(e){}
