// These cues belong to the captured S26 film, not a wall-clock animation.
export const handoffCues = {launch:1.4, icon:1.72, fadeEnd:1.84, arrival:2.12};
const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>t*t*(3-2*t);
export function launcherCoverPose(icon,screenWidth,viewportWidth){
  // Cover the filmed launcher with the full body, centred on the same point.
  // Cap its transparent canvas at the viewport edges on narrow phones.
  const room=2*Math.max(0,Math.min(icon.x-8,viewportWidth-icon.x-8));
  return {...icon,width:Math.max(icon.width,Math.min(screenWidth*1.15,room))};
}
export function handoffPose(seconds,start,icon,agent){
  const {launch,icon:atIcon,fadeEnd,arrival}=handoffCues;
  const first=seconds<atIcon;
  const t=ease(Math.max(0,Math.min(1,first
    ? (seconds-launch)/(atIcon-launch) : (seconds-atIcon)/(arrival-atIcon))));
  const a=first?start:icon,b=first?icon:agent;
  return {x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),width:mix(a.width,b.width,t),
    opacity:1-ease(Math.max(0,Math.min(1,(seconds-atIcon)/(fadeEnd-atIcon))))};
}

export function bindAgentHandoff(scene){
  const video=scene.querySelector('video'),mascot=scene.querySelector('.agent-intro-mascot');
  if(!video||!mascot)return;
  const doc=scene.ownerDocument,win=doc.defaultView;
  const reduced=win.matchMedia('(prefers-reduced-motion: reduce)');
  let callback=null;
  function draw(seconds=video.currentTime){
    if(reduced.matches){mascot.style.opacity='0';mascot.style.transform='none';return}
    const bounds=scene.getBoundingClientRect(),screen=video.getBoundingClientRect();
    if(!scene.offsetWidth||!scene.offsetHeight||!mascot.offsetWidth||!screen.width)return;
    const sx=bounds.width/scene.offsetWidth,sy=bounds.height/scene.offsetHeight;
    const base={x:bounds.left+(mascot.offsetLeft+mascot.offsetWidth/2)*sx,
      y:bounds.top+(mascot.offsetTop+mascot.offsetHeight/2)*sy,width:mascot.offsetWidth*sx};
    const point=(x,y,width)=>({x:screen.left+x*screen.width,y:screen.top+y*screen.height,width:width*screen.width});
    // Measured native S26 coordinates: launcher centre, then 136dp character.
    const icon=point(951.5/1080,1909.5/2340,189/1080);
    const start=launcherCoverPose(icon,screen.width,win.innerWidth);
    const pose=handoffPose(seconds,start,icon,
      point(.5,1025/2340,357/1080));
    mascot.style.transform=`translate3d(${(pose.x-base.x)/sx}px,${(pose.y-base.y)/sy}px,0) scale(${pose.width/base.width})`;
    mascot.style.opacity=String(pose.opacity);
  }
  function cancel(){
    if(callback!==null){video.cancelVideoFrameCallback(callback);callback=null}
  }
  function frame(){
    callback=null;
    draw();
    schedule();
  }
  function schedule(){
    if(callback===null&&video.currentTime<handoffCues.fadeEnd&&!video.paused&&!video.ended&&!doc.hidden&&!reduced.matches&&video.requestVideoFrameCallback){
      callback=video.requestVideoFrameCallback(frame);
    }
  }
  function sync(){cancel();draw();schedule()}
  for(const event of ['play','pause','ended','seeking','seeked','loadedmetadata','emptied'])video.addEventListener(event,sync);
  // Also covers browsers without decoded-frame callbacks; no polling fallback.
  video.addEventListener('timeupdate',()=>{
    draw();
    if(video.currentTime>=handoffCues.fadeEnd)cancel();
    else schedule(); // A real video loop starts the next handoff.
  });
  doc.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  new win.ResizeObserver(()=>draw()).observe(scene);
  win.addEventListener('resize',()=>draw());
  sync();
}

if(typeof document!=='undefined'){
  for(const scene of document.querySelectorAll('[data-agent-handoff]'))bindAgentHandoff(scene);
}
