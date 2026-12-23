import {classic} from './engine/classic/views';
import {world,aim} from './engine/LandscapeStage';
import {SCENE_BLUEPRINT as B,sceneId} from './engine/sceneBlueprint';
const q=new URLSearchParams(location.search);
const main=document.querySelector('main')!;
try{
  const width=Number(q.get('width')||960);
  const height=Math.round(width/B.camera.aspect);
  const frame=Number(q.get('frame')||0);
  if(!Number.isInteger(width)||width<64||Math.max(width,height)>4096||!Number.isFinite(frame))throw Error('Check width, frame and aspect');
  const view=q.get('view');
  const stage=view?null:world(width,height);
  const canvas=view?classic(view,q):document.createElement('canvas');
  if(!view){canvas.width=width;canvas.height=height}
  const ctx=canvas.getContext('2d')!;ctx.imageSmoothingQuality='high';
  const draw=(f:number)=>{if(!stage)return;aim(stage,f);stage.fx.render();ctx.drawImage(stage.r.domElement,0,0,width,height)};
  draw(frame);
  if(q.has('film')){
    const total=Number(q.get('film')),fps=Number(q.get('fps')||30);
    (async()=>{
      for(let i=0;i<total;i++){
        draw(frame+i*30/fps);
        const blob=await new Promise<Blob|null>(r=>canvas.toBlob(r,'image/jpeg',.97));
        await fetch('/frame',{method:'POST',body:blob!});
      }
      await fetch('/done',{method:'POST'});
    })().catch(e=>fetch('/error',{method:'POST',body:String(e)}));
  }else if(q.has('export'))document.body.textContent=canvas.toDataURL('image/png');
  else{
    main.replaceChildren(canvas);
    const selector=document.querySelector('select')!;
    selector.value=view||sceneId;
    document.querySelector<HTMLElement>('#play')!.hidden=!!view;
    selector.onchange=()=>{
      q.delete('scene');q.delete('view');
      q.set(selector.selectedOptions[0].dataset.classic?'view':'scene',selector.value);
      location.search=q.toString();
    };
    const play=document.querySelector('#play')!;
    let running=false,start=0,current=frame;
    function tick(now:number){
      if(!running)return;
      current=(now-start)*.03;
      draw(current);
      requestAnimationFrame(tick);
    }
    play.addEventListener('click',()=>{
      running=!running;
      play.textContent=running?'Pause':'Play';
      if(running){start=performance.now()-current/.03;requestAnimationFrame(tick)}
    });
    document.querySelector('#save')!.addEventListener('click',()=>{
      const link=document.createElement('a');
      link.href=canvas.toDataURL();link.download=(view||sceneId)+'.png';link.click();
    });
  }
}catch(e){main.textContent=String(e);console.error(e);if(q.has('film'))fetch('/error',{method:'POST',body:String(e)})}
