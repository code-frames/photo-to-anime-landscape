import {roofPaint} from './foreground';
import {rng} from './grass';
import {SCENE_BLUEPRINT as B} from './sceneBlueprint';

type C=CanvasRenderingContext2D;
type XY=[number,number];
const ink='#30243b',beam='#4b3041',copper='#68838b';
export function paintCastle(g:C){
  const c=B.castle!;
  const rand=rng(B.seed+12),pigment=rng(B.seed+86);
  const s=c.width*736/600;
  g.save();
  g.translate(c.centerX*736,c.roofY*1308);
  g.scale(s,s);
  g.lineJoin='round';g.lineCap='round';
  function stroke(col:string,w:number){g.strokeStyle=col;g.lineWidth=w;g.stroke()}
  function line(col:string,w:number,...p:XY[]){
    g.beginPath();for(const [x,y] of p)g.lineTo(x,y);stroke(col,w);
  }
  function box(x:number,y:number,w:number,h:number,col:string){
    g.fillStyle=col;g.fillRect(x,y,w,h);
  }
  function dot(x:number,y:number,r:number,col:string){
    g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
  }
  function crest(x:number,y:number,r:number){
    dot(x,y,r,beam);
    for(let i=0;i<5;i++){
      const a=i*1.2566;
      dot(x+Math.sin(a)*r*.55,y+Math.cos(a)*r*.55,r*.36,c.gold);
    }
    dot(x,y,.24*r,'#fff1c5');
  }
  function finial(x:number,y:number,size:number){
    g.save();g.translate(x,y);g.scale(size,size);
    g.beginPath();g.moveTo(-5,1);g.quadraticCurveTo(-1,-4,-3,-11);
    g.bezierCurveTo(4,-8,-3,-19,3,-22);g.quadraticCurveTo(2,-16,6,-15);
    g.quadraticCurveTo(1,-13,5,-7);g.lineTo(3,-4);g.lineTo(6,1);g.closePath();
    g.fillStyle=c.gold;g.fill();stroke('#71463b',.95);
    line('#ffe9ad',1,[0,-2],[1,-9],[0,-13],[2,-17]);crest(0,0,4);g.restore();
  }
  // Two receding elevations share a corner and each storey has its own eave shadow.
  function facade(y:number,w:number,h:number,side:number,timber=false,stone=false){
    g.save();g.translate(0,y);g.transform(side,side<0?.065:.088,0,1,0,0);
    box(0,0,w,h,stone?ink:timber?'#261d32':side<0?c.shade:c.plaster);
    for(let i=0;i<w*.82;i++){
      const x=pigment()*w;
      box(x,0,.35+pigment()*2,h,pigment()<.5?'#702c5010':'#fffafa0e');
    }
    if(stone){
      for(let row=0;row<10;row++){
        for(let x=0;x<w;){
          const width=Math.min(w-x,12+rand()*24);
          const base=row*13;
          g.fillStyle=['#524055','#483444','#5e4756','#71525b','#392b41'][Math.floor(rand()*5)];
          g.beginPath();g.moveTo(x+1,base);g.lineTo(x+width-1,base+.6);g.lineTo(x+width-2,base+11);
          g.lineTo(x+rand()*3,base+12);g.fill();x+=width;
        }
      }
      g.restore();return;
    }
    const shade=g.createLinearGradient(0,0,0,h);
    shade.addColorStop(0,'#29172be8');shade.addColorStop(.34,'#53253558');shade.addColorStop(.8,'#f6bdaf1f');
    g.fillStyle=shade;g.fillRect(0,0,w,h);
    const count=Math.max(3,Math.floor(w/37));
    for(let j=0;j<count;j++){
      const x=(j+.5)*w/count;
      const lit=!timber&&rand()>.27&&y<340;
      const ww=y>340?17:14,wh=timber?22:16;
      const wy=timber?12:18;
      box(x-ww/2-2,wy-2,ww+4,wh+4,side<0?'#786078':'#b48275');
      box(x-ww/2,wy,ww,wh,lit?c.windows:ink);
      if(lit){
        const glow=g.createRadialGradient(x,wy+7,1,x,wy+7,22);
        glow.addColorStop(0,'#fff6cfe0');glow.addColorStop(1,'#ff995500');
        g.fillStyle=glow;g.fillRect(x-24,wy-16,48,48);
      }
      for(let k=1;k<4;k++)box(x-ww/2+k*ww/4,wy,1,wh,lit?'#975453':'#ae8991');
      box(x-ww/2-1,wy+wh*.5,ww+2,1,beam);
      box(x-ww/2-2,wy+wh+1,ww+4,1.2,'#fff0da');
      if(y>340)box(x-2,h-11,4,6,ink);
      if(timber)crest(x,47,5.3);
    }
    if(timber){
      box(0,33,w+8,4,ink);
      for(let i=1;i<w+8;i+=5)box(i,21,1.25,13,'#281a32');
      for(let i=4;i<w;i+=19)box(i,6,2.8,32,ink);
      for(const a of [20,27,34]){
        box(0,a,w+9,1.8,ink);box(0,a,w+9,.65,'#efb28c');
      }
    }
    box(0,0,2,h,timber?'#372637':'#e7ad9e');
    if(timber){
      for(let k=4;k<w;k+=9){
        box(k,36,3,5,ink);box(k,39,1,3,'#c78d6c');
      }
      for(let k=0;k<3;k++)box(0,h-k*3,w,1.5,ink);
    }else{
      for(let k=2;k<w;k+=6){
        box(k,2,3,8,beam);box(k,8,2,1,'#d59882');
      }
      if(y>340){
        for(let x=35;x<w-8;x+=91){
          box(x-10,31,23,9,'#816072');
          box(x-12,29,25,7,side<0?'#bda6bc':'#dfb0b1');
          box(x-11,37,23,1.5,ink);
        }
      }
    }
    g.restore();
  }
  function eave(y:number,w:number,h:number,side:number){
    g.save();g.translate(0,y);g.scale(side,1);
    const dy=w*(side>0?.085:.063);
    const edge=(offset:number)=>{
      g.beginPath();g.moveTo(0,-9+offset);
      g.bezierCurveTo(8,4+offset,w*.87,dy+5+offset,w,dy-5+offset);
    };
    g.save();g.globalCompositeOperation='source-atop';
    g.shadowColor='#200e28bd';g.shadowBlur=16;g.shadowOffsetY=12;
    edge(3);stroke(ink,11);g.restore();
    edge(3);stroke(ink,11);edge(6);stroke('#e0ac9c',3);
    for(let x=5;x<w-4;x+=4){
      const a=dy*x/w+2-7*Math.pow(1-x/w,6)-5*Math.pow(x/w,12);
      box(x,a,2.6,7,beam);box(x,a+6,2.4,1.5,'#fde1c1');
    }
    edge(0);g.quadraticCurveTo(w*.81,dy-4-h*.5,w*.7,dy-h);
    g.lineTo(0,-h);g.closePath();
    g.fillStyle=side>0?'#243144':c.roof;g.fill();stroke(ink,1.7);
    g.save();g.clip();roofPaint(g,0,w,-h,dy+3,side>0?.37:.86,130,side>0?1:0);g.restore();
    g.save();g.clip();
    for(let tile=0;tile<w;tile+=3.8){
      const up=tile*.72,down=tile;
      line('#101b2f85',1.6,[up,-h],[down,tile/w*dy]);
      line(pigment()<.38?'#8d9ba637':'#96c9c86b',.74,[up+1,-h],[down+1,tile/w*dy]);
      for(let k=1;k<=7;k++){
        const f=k/8;
        const x=up*(1-f)+down*f,yy=-h*(1-f)+tile/w*dy*f;
        line(pigment()<.19?'#fcbb9855':'#1d203958',.68,[x,yy],[x+3.5,yy+.2]);
      }
    }
    g.restore();
    edge(0);stroke('#131e31',4);edge(-2);stroke(copper,1.35);edge(2);stroke('#f6bf9b',.8);
    g.beginPath();g.moveTo(0,-h);g.quadraticCurveTo(1,-h*.34,0,-9);stroke(ink,6);stroke('#8da09e',2);
    crest(w-2,dy-5,2.5);g.restore();
  }
  function gable(x:number,y:number,w:number,h:number,side:number){
    g.save();g.translate(x,y);g.transform(1,side*.069,0,1,0,0);
    g.beginPath();g.moveTo(-w,0);g.quadraticCurveTo(-.45*w,-.18*h,0,-h);
    g.quadraticCurveTo(.39*w,-.24*h,w,0);g.closePath();
    g.shadowColor='#281229a8';g.shadowBlur=19;g.shadowOffsetY=11;
    g.fillStyle=side<0?'#c8b0c5':'#f7d7d1';g.fill();
    g.shadowColor='transparent';stroke(beam,2);
    for(const side of [-1,1]){
      g.save();g.scale(side,1);
      for(const [offset,width,col] of [[7,3,'#b98268'],[1,5,'#f4d5ba'],[-4,9,ink],[-6,4,copper],[-8,1.4,'#d4a884']] as [number,number,string][]){
        g.beginPath();g.moveTo(0,-h+offset);
        g.quadraticCurveTo(.44*w,-.23*h+offset,w+5,offset);stroke(col,width);
      }
      crest(w*.61,-h*.13,3.2);g.restore();
    }
    for(let i=1;i<9;i++){
      const xx=(i/9-.5)*w;
      line('#76506955',.7,[xx,-h*.31],[xx,-6]);
    }
    crest(0,-h*.66,3.8);
    const win=Math.min(35,w*.44);
    box(-win/2,-h*.35,win,h*.22,ink);
    for(let i=1;i<=6;i++)box(-win/2+i*win/7,-h*.35,1,h*.22,'#b998a2');
    box(-w,-5,w*2,7,ink);
    for(let k=-1;k<=1;k++)crest(k*w*.45,-2,2.4);
    finial(0,-h-6,.65);
    g.restore();
  }
  for(const side of [-1,1])facade(430,side<0?278:246,134,side,false,true);
  // Work up from the plinth, leaving the lower gables in front of the next wall.
  const levels=[
    {y:368,l:303,r:289,h:49},{y:294,l:266,r:256,h:43},
    {y:224,l:222,r:217,h:43},{y:163,l:174,r:167,h:37},
    {y:83,l:144,r:143,h:48}
  ];
  for(let i=0;i<levels.length;i++){
    const {y,l,r,h}=levels[i];
    for(const side of [-1,1]){
      const w=side<0?l:r;
      facade(y,w-26,i===0?65:i===4?56:i===3?35:41,side,i===4);
      eave(y,w,h,side);
    }
    crest(0,y-6,4);
    if(i===4){
      g.beginPath();g.moveTo(-49,16);g.lineTo(60,28);g.lineTo(108,49);g.lineTo(-76,48);g.closePath();
      g.fillStyle=c.roof;g.fill();stroke(ink,2);
      for(let k=-40;k<60;k+=4)line('#6c9093',1,[k,17+.12*(k+40)],[k*1.65,46]);
      line(ink,8,[-44,16],[60,30]);
      line('#9cb1ab',3,[-44,13],[60,27]);
      finial(-44,13,1);finial(60,27,.86);
    }
  }
  gable(-126,372,118,84,-1);gable(71,372,59,44,1);gable(202,385,45,34,1);
  gable(124,299,77,60,1);gable(-91,228,92,72,-1);
  gable(83,169,47,30,1);gable(-43,80,60,53,-1);
  // Pigment variation across painted plaster, stone and tile, limited to the building.
  g.globalCompositeOperation='source-atop';
  for(let i=0;i<46000;i++){
    const x=pigment()*620-310,y=pigment()*565;
    box(x,y,pigment()*2.8,pigment()*1.45,pigment()<.5?'#4e2c451a':'#fff9e920');
  }
  g.restore();
}
