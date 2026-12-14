
"use strict";
var $=function(id){return document.getElementById(id)};
var video=$("video");
var playlist=[]; // {name,url}
var current=-1;
function fmt(t){if(!isFinite(t)||t<0)t=0;var m=Math.floor(t/60),s=Math.floor(t%60);
 return m+":"+(s<10?"0":"")+s;}
function renderPlaylist(){
 $("playlist").innerHTML=playlist.length?playlist.map(function(item,i){
  return '<div class="item'+(i===current?" on":"")+'"><span>'+(i===current?"<svg width='11' height='11' viewBox='0 0 24 24' fill='currentColor' aria-hidden='true' style='vertical-align:-1px'><path d='M6 4l14 8-14 8z'/></svg> ":"")+item.name.replace(/</g,"&lt;")+
  '</span><span><button class="small" data-play="'+i+'">Play</button> '+
  '<button class="small ghost" data-remove="'+i+'">Remove</button></span></div>';}).join("")
  :"<p>Playlist is empty. Add a video file or generate the demo clip.</p>";
 Array.prototype.forEach.call($("playlist").querySelectorAll("[data-play]"),function(b){
  b.onclick=function(){playIndex(+b.dataset.play);};});
 Array.prototype.forEach.call($("playlist").querySelectorAll("[data-remove]"),function(b){
  b.onclick=function(){var i=+b.dataset.remove;
   URL.revokeObjectURL(playlist[i].url);playlist.splice(i,1);
   if(i===current){current=-1;video.pause();video.removeAttribute("src");video.style.display="none";
    $("emptyStage").style.display="grid";$("nowPlaying").textContent="Nothing playing.";$("playBtn").textContent="Play";}
   else if(i<current)current--;
   renderPlaylist();};});
}
function playIndex(i){
 if(i<0||i>=playlist.length)return;
 current=i;
 $("emptyStage").style.display="none";$("demoCanvas").style.display="none";
 video.style.display="block";
 video.src=playlist[i].url;
 video.playbackRate=parseFloat($("speed").value);
 video.volume=$("vol").value/100;
 var p=video.play();if(p&&p.catch)p.catch(function(){});
 $("nowPlaying").textContent="Now playing: "+playlist[i].name;
 $("playBtn").textContent="Pause";
 renderPlaylist();
}
$("files").addEventListener("change",function(){
 var files=Array.prototype.slice.call(this.files||[]);
 $("err").textContent="";$("ok").textContent="";
 if(!files.length)return;
 var added=0,rejected=[];
 files.forEach(function(f){
  if(f.type&&f.type.indexOf("video/")!==0){rejected.push(f.name);return;}
  playlist.push({name:f.name,url:URL.createObjectURL(f)});added++;
 });
 if(rejected.length)$("err").textContent="Not video files, skipped: "+rejected.join(", ");
 if(added){$("ok").textContent=added+" video(s) added to playlist.";
  renderPlaylist();
  if(current<0)playIndex(playlist.length-added);}
 this.value="";
});
$("playBtn").onclick=function(){
 if(current<0){if(playlist.length)playIndex(0);else $("err").textContent="Add a video first, or generate the demo clip.";return;}
 if(video.paused){var p=video.play();if(p&&p.catch)p.catch(function(){});$("playBtn").textContent="Pause";}
 else{video.pause();$("playBtn").textContent="Play";}
};
$("nextBtn").onclick=function(){if(playlist.length)playIndex((current+1)%playlist.length);};
$("prevBtn").onclick=function(){if(playlist.length)playIndex((current-1+playlist.length)%playlist.length);};
video.addEventListener("timeupdate",function(){
 $("cur").textContent=fmt(video.currentTime);
 if(isFinite(video.duration)&&video.duration>0)$("seek").value=Math.round(video.currentTime/video.duration*100);
});
video.addEventListener("loadedmetadata",function(){$("dur").textContent=fmt(video.duration);});
video.addEventListener("ended",function(){
 $("playBtn").textContent="Play";
 if($("loop").checked){video.currentTime=0;video.play();}
 else if(current+1<playlist.length)playIndex(current+1);
});
video.addEventListener("error",function(){
 if(current>=0)$("err").textContent="This browser could not decode that file. Try MP4/WebM.";
});
$("seek").addEventListener("input",function(){
 if(isFinite(video.duration)&&video.duration>0)video.currentTime=this.value/100*video.duration;
});
$("vol").addEventListener("input",function(){
 video.volume=this.value/100;video.muted=false;$("muteBtn").textContent="Mute";
 try{localStorage.setItem("p132-vol",this.value)}catch(e){}});
$("muteBtn").onclick=function(){video.muted=!video.muted;
 $("muteBtn").textContent=video.muted?"Unmute":"Mute";};
$("speed").addEventListener("change",function(){
 video.playbackRate=parseFloat(this.value);
 try{localStorage.setItem("p132-speed",this.value)}catch(e){}});
$("fsBtn").onclick=function(){
 var stage=document.querySelector(".stage");
 if(stage.requestFullscreen)stage.requestFullscreen().catch(function(){});
 else $("err").textContent="Fullscreen is not available in this browser.";};
// restore prefs
var savedVol=null,savedSpeed=null;try{savedVol=localStorage.getItem("p132-vol");savedSpeed=localStorage.getItem("p132-speed")}catch(e){}
if(savedVol!==null){$("vol").value=savedVol;video.volume=savedVol/100;}
if(savedSpeed!==null){$("speed").value=savedSpeed;video.playbackRate=parseFloat(savedSpeed);}
// canvas demo clip
$("demoBtn").onclick=function(){
 $("err").textContent="";$("ok").textContent="Generating demo clip…";
 var canvas=$("demoCanvas"),ctx=canvas.getContext("2d");
 $("emptyStage").style.display="none";video.style.display="none";canvas.style.display="block";
 var start=performance.now(),DUR=4000;
 function draw(now){
  var t=Math.min(1,(now-start)/DUR);
  ctx.fillStyle="#101014";ctx.fillRect(0,0,640,360);
  for(var i=0;i<5;i++){
   ctx.beginPath();
   ctx.arc(80+t*480,180+Math.sin(t*Math.PI*2+i)*70,26-i*3,0,Math.PI*2);
   ctx.fillStyle="hsl("+(40+i*55)+",80%,60%)";ctx.fill();
  }
  ctx.fillStyle="#ececf1";ctx.font="bold 30px Arial";
  ctx.fillText("TOUSI demo clip",190,60);
  ctx.font="18px Arial";ctx.fillText("Canvas-generated • no external video",175,325);
  ctx.fillStyle="#f0b429";ctx.fillRect(0,350,640*t,10);
  if(t<1)requestAnimationFrame(draw);
 }
 requestAnimationFrame(draw);
 if(typeof MediaRecorder==="undefined"||!canvas.captureStream){
  $("ok").textContent="Demo animation shown on canvas (recording not supported in this browser, so it plays as live canvas).";
  return;
 }
 try{
  var stream=canvas.captureStream(30);
  var rec=new MediaRecorder(stream),chunks=[];
  rec.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data);};
  rec.onstop=function(){
   var blob=new Blob(chunks,{type:rec.mimeType||"video/webm"});
   playlist.push({name:"Canvas demo clip (generated)",url:URL.createObjectURL(blob)});
   $("ok").textContent="Demo clip generated and added to playlist.";
   renderPlaylist();playIndex(playlist.length-1);
  };
  rec.start();
  setTimeout(function(){if(rec.state!=="inactive")rec.stop();},DUR+150);
 }catch(e){
  $("ok").textContent="Demo animation shown on canvas (recording failed in this browser).";
 }
};
renderPlaylist();
