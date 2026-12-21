import {test} from 'node:test';
import assert from 'node:assert/strict';
import {handoffCues,handoffPose,launcherCoverPose,bindAgentHandoff} from './agent-mascot-handoff.mjs';

test('initial full body covers the filmed launcher on desktop and narrow phones without horizontal overflow',()=>{
  for(const [viewport,screenWidth,x,previousWidth] of [[320,236,250,88],[390,236,285,94],[768,236,474,130],[1440,264,1100,230]]){
    const icon={x,y:700,width:screenWidth*.175};
    const start=launcherCoverPose(icon,screenWidth,viewport);
    assert.equal(start.x,icon.x);assert.equal(start.y,icon.y);
    assert.ok(start.width>previousWidth,'initial body must be visibly larger');
    assert.ok(start.width>icon.width*2,'full body must cover the small launcher');
    assert.ok(start.x-start.width/2>=8&&start.x+start.width/2<=viewport-8);
  }
});

test('external character lands on the native launcher, joins Agent and stays absent through the request',()=>{
  const outside={x:700,y:700,width:230},icon={x:450,y:600,width:44},agent={x:350,y:350,width:83};
  assert.deepEqual(handoffPose(0,outside,icon,agent),{...outside,opacity:1});
  assert.deepEqual(handoffPose(handoffCues.icon,outside,icon,agent),{...icon,opacity:1});
  assert.equal(handoffPose(handoffCues.fadeEnd,outside,icon,agent).opacity,0,'native flight takes over without a second visible character');
  for(const seconds of [handoffCues.arrival,4,12,24.2]){
    assert.deepEqual(handoffPose(seconds,outside,icon,agent),{...agent,opacity:0});
  }
  assert.deepEqual(handoffPose(0,outside,icon,agent),{...outside,opacity:1},'loop returns to the original pose');
});

test('pause, hidden document and reduced motion cancel decoded-frame work without timers',()=>{
  const video=new EventTarget(),doc=new EventTarget(),win=new EventTarget(),reduced=new EventTarget();
  let pending=new Map(),sequence=0;
  Object.assign(video,{currentTime:0,paused:true,ended:false,
    getBoundingClientRect:()=>({left:100,top:10,width:250,height:250*13/6}),
    requestVideoFrameCallback:fn=>{pending.set(++sequence,fn);return sequence},
    cancelVideoFrameCallback:id=>pending.delete(id)});
  Object.assign(reduced,{matches:false});
  Object.assign(win,{innerWidth:1000,matchMedia:()=>reduced,ResizeObserver:class{observe(){}}});
  Object.assign(doc,{defaultView:win,hidden:false});
  const mascot={offsetLeft:400,offsetTop:300,offsetWidth:100,offsetHeight:100,style:{}};
  const scene={ownerDocument:doc,offsetWidth:600,offsetHeight:600,
    getBoundingClientRect:()=>({left:0,top:0,width:600,height:600}),
    querySelector:s=>s==='video'?video:mascot};
  bindAgentHandoff(scene);
  assert.equal(pending.size,0);
  video.paused=false;video.dispatchEvent(new Event('play'));assert.equal(pending.size,1);
  video.currentTime=2.2;video.dispatchEvent(new Event('timeupdate'));assert.equal(mascot.style.opacity,'0');
  assert.equal(pending.size,0,'no invisible per-frame work after native takeover');
  video.paused=true;video.dispatchEvent(new Event('pause'));assert.equal(pending.size,0);
  video.currentTime=0;video.dispatchEvent(new Event('seeked'));assert.equal(mascot.style.opacity,'1');
  video.paused=false;video.dispatchEvent(new Event('play'));
  doc.hidden=true;doc.dispatchEvent(new Event('visibilitychange'));assert.equal(pending.size,0);
  doc.hidden=false;doc.dispatchEvent(new Event('visibilitychange'));assert.equal(pending.size,1);
  reduced.matches=true;reduced.dispatchEvent(new Event('change'));
  assert.equal(pending.size,0);assert.equal(mascot.style.opacity,'0');
});
