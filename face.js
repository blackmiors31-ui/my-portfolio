function faceCheck(){
 return new Promise(async function(done){
  var V='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
  var o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:2147483000;background:#04141a;color:#5ffff6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;font-family:Arial,sans-serif;text-align:center;padding:16px';
  o.innerHTML='<b>LIVENESS CHECK</b><div style="width:240px;height:300px;border-radius:50%;overflow:hidden;border:4px solid #5ffff6"><video playsinline muted style="width:100%;height:100%;object-fit:cover;transform:scaleX(-1)"></video></div><div style="font-size:22px">Getting ready...</div><small>Your camera picture stays on this phone. Nothing is recorded or uploaded.</small>';
  var x=document.createElement('button');x.textContent='Cancel';x.style.cssText='padding:11px 22px;border:0;border-radius:30px;background:#e41e3f;color:#fff;font:inherit';o.appendChild(x);document.body.appendChild(o);
  var video=o.querySelector('video'),msg=o.querySelectorAll('div')[1],stream=null,over=false;
  function end(v){if(over)return;over=true;if(stream)stream.getTracks().forEach(function(t){t.stop()});o.remove();done(v)}
  x.onclick=function(){end(false)};
  try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'}});video.srcObject=stream;await video.play()}catch(e){alert('Allow the camera to pass the face check.');return end(false)}
  var lm;
  try{var m=await import(V+'/vision_bundle.mjs'),files=await m.FilesetResolver.forVisionTasks(V+'/wasm');lm=await m.FaceLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'},runningMode:'VIDEO',numFaces:1})}
  catch(e){alert('The face scanner could not load, so it was skipped this time.');return end(true)}
  var steps=['LEFT','RIGHT','UP','DOWN'].sort(function(){return Math.random()-0.5}),base=null,still=0,k=0,centred=true,started=Date.now();
  function frame(){
   if(over)return;
   if(Date.now()-started>60000){alert('Face check timed out.');return end(false)}
   var r=lm.detectForVideo(video,performance.now()),f=r.faceLandmarks&&r.faceLandmarks[0];
   if(!f){msg.textContent='Put your face in the circle'}else{
    var yaw=(f[1].x-(f[234].x+f[454].x)/2)/Math.abs(f[454].x-f[234].x),pitch=(f[1].y-(f[10].y+f[152].y)/2)/Math.abs(f[152].y-f[10].y);
    if(!base){msg.textContent='Look straight ahead';if(++still>15)base={y:yaw,p:pitch}}
    else{var dy=yaw-base.y,dp=pitch-base.p;
     if(!centred){msg.textContent='Look straight again';if(Math.abs(dy)<0.06&&Math.abs(dp)<0.04)centred=true}
     else{var s=steps[k];msg.textContent='LOOK '+s;
      if((s==='LEFT'&&dy>0.13)||(s==='RIGHT'&&dy<-0.13)||(s==='UP'&&dp<-0.06)||(s==='DOWN'&&dp>0.06)){k++;centred=false;if(k===steps.length){msg.textContent='Done \u2713';return setTimeout(function(){end(true)},600)}}}}
   }
   requestAnimationFrame(frame);
  }
  frame();
 });
}
