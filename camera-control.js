(function(){
var KEY='mior-cam-control', VER='0.10.14', BASE='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@'+VER;
var FACE='https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
var HAND='https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
var CLICKABLE='button,a,input,select,textarea,label,[role=button],[data-eye]';
function on(){try{return localStorage.getItem(KEY)==='on';}catch(e){return false;}}
function setOn(v){try{localStorage.setItem(KEY,v?'on':'off');}catch(e){}}
var built=false, panel, status, cursorEl, preview, voiceBtn, stream=null, face=null, hand=null, raf=null, cur=null, gb=null, dwellEl=null, dwellMs=0, lastBlink=0, eyeClosed=false, lastT=0, lastFrame=0, lastPinch=0, scrollPrev=null, pinchHold=0, eyeHold=0;
var drag={el:null,sx:0,sy:0,tx:0,ty:0,mode:null};
var rec=null, voicePaused=false, voiceOn=false;
var edgeMs=0;
function init(){
  if(built) return; built=true;
  var box=document.getElementById('camCtl');
  if(box){ box.checked=on(); box.addEventListener('change',function(){ setOn(box.checked); location.reload(); }); }
  if(on()) build();
}
function el(tag,css,html){var e=document.createElement(tag); if(css) e.style.cssText=css; if(html!=null) e.innerHTML=html; return e;}
function btn(label,fn){ var b=el('button','padding:8px 10px;margin:0 6px 6px 0;border-radius:20px;border:1px solid #8cc4ff;background:#1877f2;color:#fff;font:inherit;font-size:12px',label); b.setAttribute('data-eye','1'); b.onclick=fn; return b; }
function build(){
  cursorEl=el('div','position:fixed;width:26px;height:26px;margin:-13px 0 0 -13px;border:2px solid #8cc4ff;border-radius:50%;pointer-events:none;display:none;z-index:99999;background:rgba(47,129,247,0)');
  preview=el('video','position:fixed;right:10px;bottom:150px;width:200px;height:150px;border-radius:10px;object-fit:cover;transform:scaleX(-1);display:none;z-index:99998;background:#000');
  preview.playsInline=true; preview.muted=true;
  panel=el('div','position:fixed;right:10px;bottom:10px;z-index:99999;background:#12305a;border:1px solid #1d4478;border-radius:14px;padding:10px;color:#fff;font:13px system-ui,sans-serif;width:210px');
  panel.id='camPanel';
  status=el('div','margin-bottom:8px;color:#8cc4ff','Camera control: ready');
  voiceBtn=btn('Voice: off', toggleVoice);
  panel.appendChild(status);
  panel.appendChild(btn('Start', function(){ startCam(); }));
  panel.appendChild(btn('Stop', function(){ stopCam(); }));
  panel.appendChild(voiceBtn);
  panel.appendChild(btn('Scroll up', function(){ window.scrollBy(0,-400); }));
  panel.appendChild(btn('Scroll down', function(){ window.scrollBy(0,400); }));
  document.body.appendChild(cursorEl); document.body.appendChild(preview); document.body.appendChild(panel);
}
function setStatus(t){ if(status) status.textContent=t; }
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function press(t){ t.click(); }
function dragTargetAt(x,y){ var e=document.elementFromPoint(x,y); return e&&e.closest?e.closest('[data-drag]'):null; }
function grabStart(node,x,y,mode){ drag.el=node; drag.sx=x; drag.sy=y; drag.tx=parseFloat(node.getAttribute('data-tx')||0); drag.ty=parseFloat(node.getAttribute('data-ty')||0); drag.mode=mode; node.style.outline='2px dashed #8cc4ff'; var h=node.querySelector('h2'); setStatus('Moving: '+(h?h.textContent:'item')); }
function grabMove(x,y){ if(!drag.el) return; var tx=drag.tx+(x-drag.sx), ty=drag.ty+(y-drag.sy); drag.el.setAttribute('data-tx',tx); drag.el.setAttribute('data-ty',ty); drag.el.style.transform='translate('+tx+'px,'+ty+'px)'; }
function grabEnd(){ if(drag.el) drag.el.style.outline=''; drag.el=null; drag.mode=null; }
function startCam(){
  if(stream) return;
  setStatus('Asking for camera...');
  navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false}).then(function(s){
    stream=s; preview.srcObject=s; preview.style.display='block'; return preview.play();
  }).then(function(){ return loadModels(); }).then(function(){
    setStatus('Running: point, pinch or look to act'); lastT=0; lastFrame=0; loop();
  }).catch(function(e){ stopCam(); setStatus('Could not start: '+(e&&e.message?e.message:e)); });
}
function loadModels(){
  return import(BASE+'/vision_bundle.mjs').then(function(m){
    return m.FilesetResolver.forVisionTasks(BASE+'/wasm').then(function(files){
      return m.FaceLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:FACE},runningMode:'VIDEO',numFaces:1}).then(function(f){
        face=f;
        return m.HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:HAND},runningMode:'VIDEO',numHands:1}).then(function(h){hand=h;}).catch(function(){hand=null;});
      });
    });
  });
}
function stopCam(){
  if(raf) cancelAnimationFrame(raf); raf=null;
  if(stream) stream.getTracks().forEach(function(t){t.stop();}); stream=null;
  if(preview){ preview.srcObject=null; preview.style.display='none'; }
  if(cursorEl) cursorEl.style.display='none';
  if(face){face.close();face=null;} if(hand){hand.close();hand=null;}
  gb=null; cur=null; dwellEl=null; dwellMs=0; grabEnd();
  setStatus('Camera stopped');
}
function loop(){
  raf=requestAnimationFrame(loop);
  if(!face||preview.readyState<2) return;
  var now=performance.now(); if(now<=lastT) return; lastT=now;
  var dt=Math.min(100,lastFrame?now-lastFrame:16); lastFrame=now;
  var fr=face.detectForVideo(preview,now);
  var hr=hand?hand.detectForVideo(preview,now):null;
  var f=fr.faceLandmarks&&fr.faceLandmarks[0];
  var hl=hr&&hr.landmarks&&hr.landmarks[0];
  var x=null,y=null,pinch=false,blink=false;
  if(hl){ var tip=hl[8]; x=(1-tip.x)*innerWidth; y=tip.y*innerHeight; pinch=dist(tip,hl[4])<0.06; }
  else if(f&&f.length>=478){
    var gx=((f[468].x-f[33].x)/(f[133].x-f[33].x)+(f[473].x-f[362].x)/(f[263].x-f[362].x))/2-0.5;
    var gy=((f[468].y-(f[159].y+f[145].y)/2)/(f[145].y-f[159].y)+(f[473].y-(f[386].y+f[374].y)/2)/(f[374].y-f[386].y))/2;
    if(!gb) gb={x:gx,y:gy};
    x=innerWidth/2-(gx-gb.x)*4*innerWidth; y=innerHeight/2+(gy-gb.y)*4*innerHeight;
    var ear=function(t,b,l,r){return Math.hypot(f[t].x-f[b].x,f[t].y-f[b].y)/Math.hypot(f[l].x-f[r].x,f[l].y-f[r].y);};
    var eo=(ear(159,145,33,133)+ear(386,374,362,263))/2; var closed=eo<0.18; blink=closed&&!eyeClosed; eyeClosed=closed;
  }
  if(x===null){ cursorEl.style.display='none'; dwellEl=null; dwellMs=0; if(drag.mode==='eye') grabEnd(); scrollPrev=null; return; }
  x=clamp(x,0,innerWidth); y=clamp(y,0,innerHeight);
  if(!cur) cur={x:x,y:y};
  cur.x+=(x-cur.x)*0.75; cur.y+=(y-cur.y)*0.75;
  cursorEl.style.display='block'; cursorEl.style.left=cur.x+'px'; cursorEl.style.top=cur.y+'px';
  if(drag.el){
    grabMove(cur.x,cur.y);
    if(hl && !pinch && drag.mode==='finger') grabEnd();
    if(!hl && blink && drag.mode==='eye') grabEnd();
    return;
  }
  var under=document.elementFromPoint(cur.x,cur.y);
  var target=under&&under.closest?under.closest(CLICKABLE):null;
  var dragEl=target?null:dragTargetAt(cur.x,cur.y);
  if(target){
    dwellMs+=dt; cursorEl.style.background='rgba(47,129,247,'+Math.min(1,dwellMs/1000).toFixed(2)+')';
    if(dwellMs>=1000){ dwellMs=0; press(target); }
    scrollPrev=null; pinchHold=0; eyeHold=0;
  } else if(dragEl){
    dwellMs=0; cursorEl.style.background='rgba(47,129,247,0)'; scrollPrev=null;
    if(hl){ if(pinch){ pinchHold+=dt; if(pinchHold>=300){ pinchHold=0; grabStart(dragEl,cur.x,cur.y,'finger'); } } else pinchHold=0; }
    else { eyeHold+=dt; if(eyeHold>=1000){ eyeHold=0; grabStart(dragEl,cur.x,cur.y,'eye'); } }
  } else {
    dwellMs=0; cursorEl.style.background='rgba(47,129,247,0)'; pinchHold=0; eyeHold=0;
    var gain=parseFloat(localStorage.getItem('mior-scroll-gain'))||2;
    if(hl && pinch){ if(scrollPrev!==null) window.scrollBy(0,(scrollPrev-y)*gain); scrollPrev=y; }
    else { scrollPrev=null; var zone=cur.y<innerHeight*0.12?-1:(cur.y>innerHeight*0.88?1:0); if(zone){ edgeMs+=dt; if(edgeMs>=800){ edgeMs=0; window.scrollBy(0,zone*300); } } else edgeMs=0; }
  }
  if(hl && pinch && target && now-lastPinch>800){ lastPinch=now; press(target); }
  if(blink && !hl && target && now-lastBlink>800){ lastBlink=now; press(target); }
}
function speak(t){
  try{
    if(rec){ voicePaused=true; try{rec.stop();}catch(e){} }
    var u=new SpeechSynthesisUtterance(t); u.lang='en-US';
    var done=function(){ voicePaused=false; if(rec){ try{rec.start();}catch(e){} } };
    u.onend=done; u.onerror=done;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }catch(e){}
}
function toggleVoice(){
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){ setStatus('Voice is not supported in this browser'); return; }
  if(rec){ var r=rec; rec=null; voiceOn=false; try{r.stop();}catch(e){} voiceBtn.textContent='Voice: off'; speak('Voice off'); return; }
  rec=new SR(); rec.continuous=true; rec.interimResults=false; rec.lang='en-US';
  rec.onresult=function(ev){ handleVoice(ev.results[ev.results.length-1][0].transcript.toLowerCase().trim()); };
  rec.onend=function(){ if(rec&&!voicePaused){ try{rec.start();}catch(e){} } };
  rec.onerror=function(ev){ if(ev.error!=='no-speech') setStatus('Voice: '+ev.error); };
  try{ rec.start(); }catch(e){ rec=null; setStatus('Voice could not start'); return; }
  voiceOn=true; voiceBtn.textContent='Voice: on';
  speak('Voice on. What would you like to do?');
}
function go(page){ return function(){ location.href=page; }; }
var CMDS=[
  [/\bcommands\b|what can i say|help me/, function(){}, 'Say home, market, groups, messages, scanner, help, scroll up, scroll down, back, start camera, or stop camera'],
  [/\bhome\b|dashboard/, go('index.html'), 'Opening the dashboard'],
  [/market/, go('market.html'), 'Opening market'],
  [/group/, go('groups.html'), 'Opening groups'],
  [/message/, go('messages.html'), 'Opening messages'],
  [/scanner/, go('scanner.html'), 'Opening the scanner'],
  [/\bhelp\b/, go('help.html'), 'Opening help'],
  [/scroll down/, function(){ window.scrollBy(0,400); }, 'Scrolling down'],
  [/scroll up/, function(){ window.scrollBy(0,-400); }, 'Scrolling up'],
  [/\bback\b/, function(){ history.back(); }, 'Going back'],
  [/start camera/, function(){ startCam(); }, 'Starting the camera'],
  [/stop camera/, function(){ stopCam(); }, 'Stopping the camera']
];
function handleVoice(t){
  for(var i=0;i<CMDS.length;i++){
    if(CMDS[i][0].test(t)){ var say=CMDS[i][2]; setStatus('Voice: '+say); CMDS[i][1](); if(!/Opening/.test(say)) speak(say+'. What next?'); return; }
  }
  setStatus('Heard: '+t);
  speak("Sorry, I didn't catch that. Say home, market, groups, messages, scanner, help, scroll up, scroll down, back, or commands.");
}
document.addEventListener('DOMContentLoaded',init);
if(document.readyState!=='loading') init();
})();
