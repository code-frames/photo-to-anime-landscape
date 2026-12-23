import {photoStage} from './engine/photo/stage';
import {rooftopStage} from './rooftop';
const q=new URLSearchParams(location.search),main=document.querySelector('main')!;
(async()=>{
  const raw=document.getElementById('blueprint')!.textContent!;if(!raw)throw Error('Open this page through render.mjs or film.mjs with a scene file');
  const s=JSON.parse(raw);if(s.kind==='rooftop')s.photo??={width:1920,height:1080};const width=Number(q.get('width')||736),height=s.view&&s.kind!=='rooftop'?Math.round(width*s.view.out[1]/s.view.out[0]/2)*2:Math.round(width*s.photo.height/s.photo.width/2)*2,frame=Number(q.get('frame')||0);
  if(!(width>=64)||Math.max(width,height)>4096)throw Error('Check width');
  const off=new Set((q.get('off')||'').split(',')),rt=s.kind==='rooftop'?rooftopStage(s,width,height):null,st=rt?{seconds:rt.seconds,r:{domElement:rt.canvas},draw:(f:number)=>rt.draw(off.has('camera')?0:f)}:photoStage(s,width,height,off,q.get('light')),c=document.createElement('canvas');c.width=width;c.height=height;const g=c.getContext('2d')!;g.imageSmoothingQuality='high';
  const draw=(f:number)=>{st.draw(f);g.drawImage(st.r.domElement,0,0,width,height)};draw(frame);
  if(q.has('film')){const n=Number(q.get('film')),fps=Number(q.get('fps')||30);for(let i=0;i<n;i++){draw(frame+i*30/fps);const b=await new Promise<Blob|null>(r=>c.toBlob(r,'image/jpeg',.97));await fetch('/frame',{method:'POST',body:b!})}await fetch('/done',{method:'POST'})}
  else if(q.has('export'))document.body.textContent=c.toDataURL('image/png');
  else{main.replaceChildren(c);const t0=performance.now();const tick=()=>{draw((performance.now()-t0)*.03%(st.seconds*30));requestAnimationFrame(tick)};tick()}
})().catch(e=>{main.textContent=String(e?.message||e);if(q.has('film'))fetch('/error',{method:'POST',body:String(e)})});
