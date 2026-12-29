(function(){
var KEY='mior-cam-control', VER='0.10.14', BASE='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@'+VER;
var FACE='https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
var HAND='https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
var CLICKABLE='button,a,input,select,textarea,label,[role=button],[data-eye]';
var scrollPrev=null;
function on(){try{return localStorage.getItem(KEY)==='on';}catch(e){return false;}}
function setOn(v){try{localStorage.setItem(KEY,v?'on':'off');}catch(e){}}
var built=false, panel, status, cursorEl, preview, stream=null, face=null, hand=null, raf=null, cur=null, gb=null, dwellEl=null, dwellMs=0, lastBlink=0, eyeClosed=false, lastT=0, scrollMs=0, lastPinch=0, lastFrame=0;
function init(){
  if(built) return; built=true;
  var box=document.getElementById('camCtl');
  if(box){ box.checked=on(); box.addEventListener('change',function(){ setOn(box.checked); location.reload(); }); }
  if(on()) build();
}
function el(tag,css,html){var e=document.createElement(tag); if(css) e.style.cssText=css; if(html!=null) e.innerHTML=html; return e;}
function build(){
  cursorEl=el('div','position:fixed;width:26px;height:26px;margin:-13px 0 0 -13px;border:2px solid #8cc4ff;border-radius:50%;pointer-events:none;display:none;z-index:99999;background:rgba(47,129,247,0)');
  preview=el('video','position:fixed;right:10px;bottom:150px;width:200px;height:150px;border-radius:10px;object-fit:cover;transform:scaleX(-1);display:none;z-index:99998;background:#000');
  preview.playsInline=true; preview.muted=true;
  panel=el('div','position:fixed;right:10px;bottom:10px;z-index:99999;background:#12305a;border:1px solid #1d4478;border-radius:14px;padding:10px;color:#fff;font:13px system-ui,sans-serif;width:200px');
  status=el('div','margin-bottom:8px;color:#8cc4ff','Camera control: ready');
  var startB=el('button','padding:8px 12px;margin-right:6px;border-radius:20px;border:1px solid #8cc4ff;background:#1877f2;color:#fff;font:inherit','Start');
  var stopB=el('button','padding:8px 12px;border-radius:20px;border:1px solid #8cc4ff;background:transparent;color:#8cc4ff;font:inherit','Stop');
  startB.setAttribute('data-eye','1'); stopB.setAttribute('data-eye','1');
  startB.onclick=function(){ startCam(); };
  stopB.onclick=function(){ stopCam(); };
  panel.id='camPanel';
  panel.appendChild(status); panel.appendChild(startB); panel.appendChild(stopB);
  document.body.appendChild(cursorEl); document.body.appendChild(preview); document.body.appendChild(panel);
}
function setStatus(t){ if(status) status.textContent=t; }
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function startCam(){
  if(stream) return;
  setStatus('Asking for camera...');
  navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false}).then(function(s){
    stream=s; preview.srcObject=s; preview.style.display='block'; return preview.play();
  }).then(function(){ return loadModels(); }).then(function(){
    setStatus('Running: point or look to click'); lastT=0; lastFrame=0; loop();
  }).catch(function(e){
    stopCam(); setStatus('Could not start: '+(e&&e.message?e.message:e));
  });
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
  gb=null; cur=null; dwellEl=null; dwellMs=0;
  setStatus('Camera stopped');
}
function press(t){ t.click(); }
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
  if(hl){
    var tip=hl[8]; x=(1-tip.x)*innerWidth; y=tip.y*innerHeight; pinch=dist(tip,hl[4])<0.06;
  } else if(f&&f.length>=478){
    var gx=((f[468].x-f[33].x)/(f[133].x-f[33].x)+(f[473].x-f[362].x)/(f[263].x-f[362].x))/2-0.5;
    var gy=((f[468].y-(f[159].y+f[145].y)/2)/(f[145].y-f[159].y)+(f[473].y-(f[386].y+f[374].y)/2)/(f[374].y-f[386].y))/2;
    if(!gb) gb={x:gx,y:gy};
    x=innerWidth/2-(gx-gb.x)*4*innerWidth; y=innerHeight/2+(gy-gb.y)*4*innerHeight;
    var ear=function(t,b,l,r){return Math.hypot(f[t].x-f[b].x,f[t].y-f[b].y)/Math.hypot(f[l].x-f[r].x,f[l].y-f[r].y);};
    var eo=(ear(159,145,33,133)+ear(386,374,362,263))/2; var closed=eo<0.18; blink=closed&&!eyeClosed; eyeClosed=closed;
  }
  if(x===null){ cursorEl.style.display='none'; dwellEl=null; dwellMs=0; return; }
  x=clamp(x,0,innerWidth); y=clamp(y,0,innerHeight);
  if(!cur) cur={x:x,y:y};
  cur.x+=(x-cur.x)*0.35; cur.y+=(y-cur.y)*0.35;
  cursorEl.style.display='block'; cursorEl.style.left=cur.x+'px'; cursorEl.style.top=cur.y+'px';
  var under=document.elementFromPoint(cur.x,cur.y);
  var target=under&&under.closest?under.closest(CLICKABLE):null;
  if(target!==dwellEl){dwellEl=target;dwellMs=0;}
  if(target){
    dwellMs+=dt; cursorEl.style.background='rgba(47,129,247,'+Math.min(1,dwellMs/1000).toFixed(2)+')';
    if(dwellMs>=1000){dwellMs=0; press(target);}
    scrollMs=0;
  } else {
    cursorEl.style.background='rgba(47,129,247,0)';
    var zone=cur.y<innerHeight*0.12?-1:(cur.y>innerHeight*0.88?1:0);
    if(zone){ scrollMs+=dt; if(scrollMs>=800){scrollMs=0; window.scrollBy(0,zone*300);} } else scrollMs=0;
  }
  if(pinch && target && now-lastPinch>800){lastPinch=now; press(target);}
  if(hl){ if(pinch && !target){ if(scrollPrev!==null) window.scrollBy(0,(scrollPrev-y)*2); scrollPrev=y; } else scrollPrev=null; }
  if(blink && !hl && target && now-lastBlink>800){lastBlink=now; press(target);}
}
document.addEventListener('DOMContentLoaded',init);
if(document.readyState!=='loading') init();
})();
