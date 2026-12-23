import {rng} from './grass';

// A flat brush leaves broken, angular edges. Group many marks into one
// leafy spray, with a shared direction and a single shadow beneath it.
export function foliage(canvas: HTMLCanvasElement, seed: number, lighting: number, palette?: string[]) {
  const g = canvas.getContext('2d')!;
  const {width: w, height: h} = canvas;
  const mask = g.getImageData(0, 0, w, h).data;
  const random = rng(1307 + seed * 71);
  const cover = (x: number, y: number) => x<0 || x>=w || y<0 || y>=h ? 0 :
    mask[4*(Math.floor(y)*w + Math.floor(x))+3]/255;
  const colors = palette ?? ['#172832','#233435','#324443','#495744','#757346','#ae8b43','#d8ab59'];
  const dab = (x:number, y:number, size:number, angle:number) => {
    const u = size*Math.cos(angle), v = size*Math.sin(angle);
    g.moveTo(x-u,y-v);
    g.lineTo(x-u*0.45+v*0.48,y-v*0.45-u*0.48);
    g.lineTo(x+u*0.6+v*0.35,y+v*0.6-u*0.35);
    g.lineTo(x+u,y+v);
    g.lineTo(x+u*0.2-v*0.42,y+v*0.2+u*0.42);
    g.closePath();
  };
  g.save();
  g.globalCompositeOperation='source-atop';
  for (let i=0;i<2900;i++) {
    const x=random()*w, y=random()*h;
    if (cover(x,y)<0.45) continue;
    const radius=15+random()*39;
    // Clusters that have another branch above and toward the sun stay cool.
    const light = 1-(cover(x-43,y-28)+cover(x-85,y-60)+cover(x-125,y-72))/3;
    const value = 0.48*(1-x/w)+0.22*(1-y/h)+0.65*light+
      [-0.25,-0.045,0.06][lighting]+(random()-0.5)*0.55;
    const tone = Math.max(1,Math.min(5,Math.floor(1+value*4)));
    const lean = (random()-0.5)*1.7;
    for (let layer=0;layer<3;layer++) {
      g.fillStyle=colors[Math.max(0,tone+layer-1)];
      g.globalAlpha=[0.68,0.81,0.72][layer];
      g.beginPath();
      for (let j=0;j<[19,21,9][layer];j++) {
        const a=random()*Math.PI*2, r=Math.sqrt(random())*radius;
        const dx=r*Math.cos(a), dy=r*Math.sin(a)*0.61;
        dab(x+dx-layer*radius*0.22,y+dy+lean*dx*0.35+(1-layer)*radius*0.39,
          (4+random()*10)*(1.2-layer*0.24),lean+random()*1.6-0.8);
      }
      g.fill();
    }
  }
  g.restore();
}

// Tile pans, raised joints, occasional replacement tiles and runoff stains.
// The caller clips the strokes to one roof plane.
export function roofPaint(g: CanvasRenderingContext2D, left: number, right: number,
  top: number, bottom: number, sun: number, distance: number, side: number) {
  const r=rng(Math.round((left%11520)*11+top*59));
  const pitch=Math.max(4,Math.min(16,620/distance)), height=bottom-top;
  const slant=side ? 0.47 : -0.12;
  g.save();
  g.translate(left,top);
  g.transform(1,0,slant,1,0,0);
  const wash=g.createLinearGradient(0,0,0,height);
  wash.addColorStop(0,'rgba(255,218,170,0.14)');
  wash.addColorStop(0.55,'rgba(69,50,64,0.03)');
  wash.addColorStop(1,'rgba(20,23,41,0.32)');
  g.fillStyle=wash;
  g.fillRect(-height,0,right-left+height*2,height);
  for(let x=-height;x<right-left+height;x+=pitch) {
    const stroke=Math.max(0.7,pitch*0.12);
    g.fillStyle='rgba(28,24,37,0.19)';
    g.fillRect(x,0,stroke,height);
    g.fillStyle='rgba(255,220,183,'+(0.06+sun*0.085)+')';
    g.fillRect(x+stroke,0,stroke,height);
    if(r()<0.28) {
      g.fillStyle='rgba(41,34,50,0.09)';
      g.fillRect(x,0,pitch,height*(0.32+r()*0.68));
    }
    const step=height/Math.max(4,Math.round(height/7));
    for(let y=0;y<height;y+=step) {
      const k=r();
      if(k<0.34) {
        g.fillStyle=k<0.17?'rgba(255,212,166,0.045)':'rgba(23,20,33,0.055)';
        g.fillRect(x+stroke,y,pitch-stroke,step);
      }
      g.fillStyle='rgba(31,22,33,0.15)';
      g.fillRect(x,y+step-1,pitch*0.78,1);
    }
  }
  g.restore();
}
