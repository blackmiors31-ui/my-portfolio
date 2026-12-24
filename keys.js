var MK=(function(){
 function b64(a){return btoa(String.fromCharCode.apply(null,new Uint8Array(a)))}
 function unb64(s){return Uint8Array.from(atob(s),function(c){return c.charCodeAt(0)})}
 var curve={name:'ECDH',namedCurve:'P-256'};
 async function shared(mine,otherPub){
  var priv=await crypto.subtle.importKey('jwk',mine.priv,curve,false,['deriveKey']);
  var pub=await crypto.subtle.importKey('raw',unb64(otherPub),curve,false,[]);
  return crypto.subtle.deriveKey({name:'ECDH',public:pub},priv,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 }
 return {
  ensure:async function(db,uid){
   var j=null;try{j=JSON.parse(localStorage.getItem('mk:'+uid))}catch(e){}
   if(!j){
    var k=await crypto.subtle.generateKey(curve,true,['deriveKey']);
    j={priv:await crypto.subtle.exportKey('jwk',k.privateKey),pub:b64(await crypto.subtle.exportKey('raw',k.publicKey))};
    localStorage.setItem('mk:'+uid,JSON.stringify(j));
   }
   var r=await db.from('user_keys').select('pub').eq('user_id',uid).maybeSingle();
   if(!r.error&&(!r.data||r.data.pub!==j.pub))await db.from('user_keys').upsert({user_id:uid,pub:j.pub});
   return j;
  },
  seal:async function(mine,otherPub,text){
   var iv=crypto.getRandomValues(new Uint8Array(12));
   var c=await crypto.subtle.encrypt({name:'AES-GCM',iv:iv},await shared(mine,otherPub),new TextEncoder().encode(text));
   return ['enc2',mine.pub,otherPub,b64(iv),b64(c)].join(':');
  },
  open:async function(mine,body,sentByMe){
   var p=body.split(':'),myPub=sentByMe?p[1]:p[2],other=sentByMe?p[2]:p[1];
   if(!mine||myPub!==mine.pub)return '\uD83D\uDD12 This message can only be read on the phone or browser it was encrypted for.';
   try{var d=await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(p[3])},await shared(mine,other),unb64(p[4]));return '\uD83D\uDD12 '+new TextDecoder().decode(d)}
   catch(e){return '\uD83D\uDD12 Cannot read this message.'}
  }
 };
})();
