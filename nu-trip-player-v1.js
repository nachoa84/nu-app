/* Enhanced controls for the official YouTube videos. Native embed remains the fallback. */
(function(root){
 "use strict";
 const glyphs={
  play:"M8 5v14l11-7z",pause:"M8 5v14M16 5v14",
  volume:"M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12",
  muted:"M4 9h4l5-4v14l-5-4H4zM17 9l5 6m0-6-5 6",
  full:"M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"
 };
 function svg(name){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+glyphs[name]+'"/></svg>'}
 function time(seconds){
  const n=Math.max(0,Math.floor(Number(seconds)||0)),h=Math.floor(n/3600),m=Math.floor(n%3600/60),s=n%60;
  return (h?h+":"+String(m).padStart(2,"0"):m)+":"+String(s).padStart(2,"0");
 }
 let apiPromise=null,active=null;
 function youtubeApi(){
  if(root.YT?.Player)return Promise.resolve(root.YT);
  if(apiPromise)return apiPromise;
  apiPromise=new Promise((resolve,reject)=>{
   const script=document.createElement("script");script.src="https://www.youtube.com/iframe_api";script.async=true;
   let poll,timeout;
   function done(error){
    clearInterval(poll);clearTimeout(timeout);script.onerror=null;
    if(error){script.remove();reject(error)}else resolve(root.YT);
   }
   script.onerror=()=>done(Error("YouTube API unavailable"));
   poll=setInterval(()=>{if(root.YT?.Player)done()},100);
   timeout=setTimeout(()=>done(Error("YouTube API timeout")),12000);
   document.head.append(script);
  }).catch(error=>{apiPromise=null;throw error});
  return apiPromise;
 }
 function destroy(){
  if(!active)return;
  const state=active;active=null;state.closed=true;clearInterval(state.timer);
  try{state.player?.destroy()}catch{}
 }
 function mount(host,{id,title}){
  if(!host||!/^[-_a-zA-Z0-9]{11}$/.test(id))return;
  destroy();
  const state={host,player:null,closed:false,timer:null,dragging:false};active=state;
  host.innerHTML='<div class="nu-trip-screen"><div data-trip-frame></div></div>'+
   '<div class="nu-trip-controls" data-trip-controls hidden>'+
   '<button type="button" data-trip-toggle aria-label="Reproducir">'+svg("play")+'</button>'+
   '<span data-trip-elapsed>0:00</span><input data-trip-seek type="range" min="0" max="1" step="0.1" value="0" aria-label="Posición del video">'+
   '<span data-trip-duration>0:00</span><button type="button" data-trip-mute aria-label="Silenciar">'+svg("volume")+'</button>'+
   '<button type="button" data-trip-full aria-label="Pantalla completa">'+svg("full")+'</button></div>'+
   '<p class="nu-trip-status" data-trip-status role="status">Cargando reproductor…</p>';
  const frame=host.querySelector("[data-trip-frame]"),screen=host.querySelector(".nu-trip-screen"),controls=host.querySelector("[data-trip-controls]"),
   status=host.querySelector("[data-trip-status]"),toggle=host.querySelector("[data-trip-toggle]"),
   mute=host.querySelector("[data-trip-mute]"),full=host.querySelector("[data-trip-full]"),
   seek=host.querySelector("[data-trip-seek]"),elapsed=host.querySelector("[data-trip-elapsed]"),duration=host.querySelector("[data-trip-duration]");
  function fallback(){
   if(state.closed||state.fallback)return;
   state.fallback=true;
   clearInterval(state.timer);
   try{state.player?.destroy()}catch{}
   state.player=null;controls.hidden=true;status.textContent="Controles de YouTube";
   const iframe=document.createElement("iframe");iframe.className="nu-trip-native";
   iframe.src="https://www.youtube-nocookie.com/embed/"+id+"?autoplay=1&playsinline=1";
   iframe.title=title;iframe.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
   iframe.allowFullscreen=true;screen.replaceChildren(iframe);
  }
  function sync(){
   if(state.closed||state.fallback||!state.player)return;
   try{
    const p=state.player,d=Number(p.getDuration())||0,t=Number(p.getCurrentTime())||0,playing=p.getPlayerState()===1,muted=p.isMuted();
    toggle.innerHTML=svg(playing?"pause":"play");toggle.setAttribute("aria-label",playing?"Pausar":"Reproducir");
    mute.innerHTML=svg(muted?"muted":"volume");mute.setAttribute("aria-label",muted?"Activar sonido":"Silenciar");
    if(!state.dragging){seek.max=String(d||1);seek.value=String(t);seek.setAttribute("aria-valuetext",time(t)+" de "+time(d));elapsed.textContent=time(t)}
    duration.textContent=time(d);
   }catch{}
  }
  toggle.onclick=()=>{if(!state.player)return;try{state.player.getPlayerState()===1?state.player.pauseVideo():state.player.playVideo();sync()}catch{}};
  mute.onclick=()=>{if(!state.player)return;try{state.player.isMuted()?state.player.unMute():state.player.mute();sync()}catch{}};
  full.onclick=()=>{
   const request=host.requestFullscreen||host.webkitRequestFullscreen;
   if(request)try{const result=request.call(host);result?.catch?.(()=>{})}catch{}
  };
  if(!host.requestFullscreen&&!host.webkitRequestFullscreen)full.hidden=true;
  seek.addEventListener("input",()=>{state.dragging=true;elapsed.textContent=time(seek.value)});
  seek.addEventListener("change",()=>{try{state.player?.seekTo(Number(seek.value),true)}catch{}state.dragging=false;sync()});
  seek.addEventListener("blur",()=>{state.dragging=false;sync()});
  youtubeApi().then(YT=>{
   if(state.closed||!host.isConnected)return;
   try{
    state.player=new YT.Player(frame,{
     host:"https://www.youtube-nocookie.com",videoId:id,width:"100%",height:"100%",
     playerVars:{controls:0,fs:0,playsinline:1,rel:0,enablejsapi:1,origin:root.location.origin},
     events:{
      onReady:e=>{
       if(state.closed||state.fallback)return;
       state.player=e.target;controls.hidden=false;status.textContent="";
       sync();
       try{e.target.playVideo()}catch{}
      },
      onStateChange:e=>{
       if(state.closed||state.fallback)return;
       clearInterval(state.timer);state.timer=null;
       if(e.data===1||e.data===3){
        status.textContent="";state.timer=setInterval(sync,250);
       }
       sync();
      },
      onAutoplayBlocked:()=>{if(!state.closed)status.textContent="Tocá reproducir para comenzar."},
      onError:()=>fallback()
     }
    });
   }catch{fallback()}
  }).catch(fallback);
 }
 root.NuTripPlayer={mount,destroy,time};
})(window);
