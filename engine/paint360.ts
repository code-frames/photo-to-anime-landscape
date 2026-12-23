import {SCENE_BLUEPRINT as B, Point} from './sceneBlueprint';

import {foliage} from './foreground';
import {rng} from './grass';
import {buildTree, Species} from './paintTree2';
import {SPECIES} from './species';

const P=B.palette;
export const PX = 32, FW = 360 * PX, D = Math.PI / 180, PXT = PX / D;
export const SUN=B.sun;
export type Band = {lo: number; hi: number; h: number};
const band = (lo: number, hi: number): Band => ({lo, hi, h: Math.ceil((Math.tan(hi * D) - Math.tan(lo * D)) * PXT)});
export const SKY = band(-8, 40), FAR = band(-12, 27), NEAR = band(-35, 22);
export const rowOf = (b: Band, el: number) => (Math.tan(b.hi * D) - Math.tan(el * D)) * PXT;
const elOfRow = (b: Band, y: number) => Math.atan(Math.tan(b.hi * D) - y / PXT) / D;
export const colOf = (az: number) => (((az % 360) + 360) % 360) * PX;
const wrap180 = (a: number) => ((a % 360) + 540) % 360 - 180;
type RGB = [number, number, number];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const scl = (a: RGB, k: number): RGB => [a[0] * k, a[1] * k, a[2] * k];
const css = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const cl = (x: number) => Math.max(0, Math.min(1, x));
export const mk = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
type C2 = CanvasRenderingContext2D;
/** for something in direction az: side > 0 = the sun is to its right on screen; back > 0 = backlit (sun behind it) */
const lightAt = (az: number) => { const r = wrap180(SUN.az - az) * D; return {side: Math.sin(r), back: Math.cos(r)}; };


const wrapAt = (x: number, half: number, fn: (x: number) => void) => { fn(x); if (x - half < 0) fn(x + FW); if (x + half > FW) fn(x - FW); };

function skyProf(el:number){
  const stops=B.skyStops;
  let t=stops[0].zenithMix;
  for(let i=1;i<stops.length;i++){
    const a=stops[i-1], b=stops[i];
    t+=(b.zenithMix-a.zenithMix)*cl((el-a.el)/(b.el-a.el));
  }
  return mix(hex(P.skyHorizon),hex(P.skyZenith),t);
}
export function paintSky(pastel=true){
  const c=mk(FW,SKY.h),g=c.getContext('2d')!;
  for(let y=0;y<c.height;y++){
    g.fillStyle=css(skyProf(elOfRow(SKY,y)));
    g.fillRect(0,y,FW,1);
  }
  wrapAt(colOf(SUN.az),440,x=>{
    const y=rowOf(SKY,SUN.el);
    const halo=g.createRadialGradient(x,y,0,x,y,440);
    halo.addColorStop(0,css(hex(P.cloudLit),B.layers?.62:.87));
    if(B.layers){halo.addColorStop(.09,css(hex(P.cloudLit),.4));halo.addColorStop(.32,css(hex(P.cloudLit),.14))}
    halo.addColorStop(1,css(hex(P.cloudLit),0));
    g.fillStyle=halo;g.fillRect(x-440,y-440,880,880);
    g.fillStyle=P.cloudLit;g.beginPath();g.arc(x,y,12,0,Math.PI*2);g.fill();
  });
  return c;
}
const R1=hex(P.cloudLit), U1=hex(P.cloudShade), U2=mix(U1,hex(P.shadowTint),.18);
const R2=mix(R1,U1,.16), MI=mix(U1,R1,.44);
type Mass = {x: number; y: number; R: number; bumps: [number, number, number][]};

function cumulus(g: C2, b: Band, az: number, baseEl: number, wDeg: number, hDeg: number, seed: number, haze = 0, trans = 0, shadow = 0, pastel = true) {
  const r = rng(seed * 7907 + 3);
  const Wp = wDeg * PX, cx = colOf(az), base = rowOf(b, baseEl), top = rowOf(b, baseEl + hDeg), Hp = base - top;
  const {side, back} = lightAt(az), fr = (1 - back) / 2;          // fr: 0 backlit .. 1 front-lit
  let lx = side * 0.95, ly = -(0.45 + 0.55 * Math.max(0, back)); const ll = Math.hypot(lx, ly); lx /= ll; ly /= ll;
  const towers = Array.from({length: 1 + (r() * 3 | 0)}, () => [(r() - 0.5) * 1.1, 0.55 + r() * 0.45, 0.13 + r() * 0.15]);
  const prof = (u: number) => {
    let v = 0.36 * Math.pow(Math.max(0, 1 - u * u), 0.6);
    for (const [p, h, w] of towers) v = Math.max(v, h * Math.exp(-((u - p) ** 2) / (2 * w * w)));
    return v * (1 - u ** 8);
  };
  const unit = Math.min(Hp * 0.16, Wp * 0.1);
  const M: Mass[] = [];
  const addMass = (x: number, y: number, R: number) => {
    const bumps: [number, number, number][] = [], nb = 7 + (r() * 6 | 0);
    for (let i = 0; i < nb; i++) {
      const a = -Math.PI * (0.03 + 0.94 * (i + r() * 0.7) / nb), br = R * (0.24 + r() * 0.24), dist = R * (0.72 + r() * 0.14);
      const bx = x + Math.cos(a) * dist, by = y + Math.sin(a) * dist;
      bumps.push([bx, by, br]);
      for (let j = 0, ns = 2 + (r() * 3 | 0); j < ns; j++) { const a2 = a + (r() - 0.5) * 1.5; bumps.push([bx + Math.cos(a2) * br * 0.86, by + Math.sin(a2) * br * 0.86, br * (0.2 + r() * 0.2)]); }
    }
    M.push({x, y, R, bumps});
  };
  for (let u = -1; u <= 1; u += 0.08 + r() * 0.06) {
    const ht = prof(u) * Hp; if (ht < unit * 0.6) continue;
    const R = unit * (0.7 + r() * 0.55) * (0.8 + 0.5 * prof(u));
    addMass(cx + u * Wp / 2, base - ht + R * 0.95, R);
  }
  for (let i = 0, n = Math.round(Wp * Hp / (unit * unit) * 0.22); i < n; i++) {
    const u = r() * 2 - 1, ht = prof(u) * Hp; if (ht < unit) continue;
    const R = unit * (0.8 + r() * 0.6);
    addMass(cx + u * Wp / 2, Math.min(base - R * 0.25, base - r() * ht + R * 0.4), R);
  }
  M.sort((p, q) => p.y - q.y);
  const pad = unit * 2.6, lw = Math.ceil(Wp + 2 * pad), lh = Math.ceil(Hp + 2 * pad), ox = cx - Wp / 2 - pad, oy = top - pad;
  const lc = mk(lw, lh), k = lc.getContext('2d')!;
  // a brush-dabbed lobe: radius wobbles with a few seeded harmonics and small flicks, flattened underneath
  const lobe = (x: number, y: number, rr: number) => {
    const p = new Path2D(), h = Math.abs((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1), p1 = h * 6.283, p2 = h * 41.7, p3 = h * 97.1, nv = Math.max(14, Math.min(48, Math.round(rr * 0.9)));
    for (let i = 0; i <= nv; i++) {
      const a = i / nv * Math.PI * 2, fl = Math.sin(a * 11 + p3) > 0.82 ? 0.07 : 0;
      const q = rr * (1 + 0.1 * Math.sin(2 * a + p1) + 0.07 * Math.sin(5 * a + p2) + 0.04 * Math.sin(9 * a + p3) + fl);
      const px = x - ox + Math.cos(a) * q * 1.08, py = y - oy + Math.sin(a) * q * (Math.sin(a) > 0 ? 0.7 : 0.9);
      if (i === 0) p.moveTo(px, py); else p.lineTo(px, py);
    }
    p.closePath(); return p;
  };
  // height field (float): every mass and bump is a wobbly sphere cap, max-blended; lower masses sit nearer the viewer
  const HF = new Float32Array(lw * lh), mcv = mk(lw, lh), mq = mcv.getContext('2d')!; mq.fillStyle = '#fff';
  const zOf = (m: Mass) => cl((m.y - top) / Hp) * unit * 1.4;
  const sphere = (x: number, y: number, R: number, z0: number) => {
    mq.fill(lobe(x, y, R));
    const hh = Math.abs((Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1), p1 = hh * 6.283;
    const cx = x - ox, cy = y - oy, ext = R * 1.3;
    for (let yy = Math.max(0, Math.floor(cy - ext)); yy < Math.min(lh, Math.ceil(cy + ext)); yy++) {
      const dyr = yy - cy, dy = dyr / (dyr > 0 ? 0.7 : 0.9);
      for (let xx = Math.max(0, Math.floor(cx - ext)); xx < Math.min(lw, Math.ceil(cx + ext)); xx++) {
        const dxr = xx - cx, dx = dxr / 1.08, a = Math.atan2(dyr, dxr);
        const q = R * (1 + 0.04 * Math.sin(2 * a + p1));                 // smooth round volume (the wobble lives in the outline)
        const t2 = (dx * dx + dy * dy) / (q * q);
        if (t2 >= 1) continue;
        const v = z0 + R * Math.sqrt(1 - t2), i = yy * lw + xx;
        if (v > HF[i]) HF[i] = v;
      }
    }
  };
  for (const m of M) {
    const z = zOf(m);
    sphere(m.x, m.y, m.R, z);
    for (const [bx, by, br] of m.bumps) {
      mq.fill(lobe(bx, by, br));                                            // bumps shape the outline only
      const dd = Math.hypot(bx - m.x, by - m.y) / m.R;                       // and lift the edge just under them a little
      if (br > m.R * 0.3) sphere(bx, by, br * 0.9, z + m.R * Math.sqrt(Math.max(0, 1 - Math.min(1, dd) ** 2)) * 0.8 - br * 0.75);
    }
  }
  const boxBlur = (src: Float32Array, r: number) => {
    let a = Float32Array.from(src), b2 = new Float32Array(src.length); const R0 = Math.max(1, Math.round(r / 1.7));
    for (let pass = 0; pass < 3; pass++) {
      for (let y = 0; y < lh; y++) { let acc = 0; const row = y * lw; for (let x = -R0; x <= R0; x++) acc += a[row + Math.min(lw - 1, Math.max(0, x))];
        for (let x = 0; x < lw; x++) { b2[row + x] = acc / (2 * R0 + 1); acc += a[row + Math.min(lw - 1, x + R0 + 1)] - a[row + Math.max(0, x - R0)]; } }
      [a, b2] = [b2, a];
      for (let x = 0; x < lw; x++) { let acc = 0; for (let y = -R0; y <= R0; y++) acc += a[Math.min(lh - 1, Math.max(0, y)) * lw + x];
        for (let y = 0; y < lh; y++) { b2[y * lw + x] = acc / (2 * R0 + 1); acc += a[Math.min(lh - 1, y + R0 + 1) * lw + x] - a[Math.max(0, y - R0) * lw + x]; } }
      [a, b2] = [b2, a];
    }
    return a;
  };
  const Hs = boxBlur(HF, Math.max(3, unit * 0.14)), Hb = boxBlur(HF, Math.max(6, unit * 0.45)), MA = mq.getImageData(0, 0, lw, lh).data;
  // the sun as seen from this cloud: x right, y up, z toward the viewer (lifted a little so tops always catch it)
  const rel = wrap180(SUN.az - az) * D, se = SUN.el * D;
  // anime convention: only clouds close to the sun line go backlit; side clouds are lit across, on their sun side
  const cb = Math.cos(rel);
  let Lx = Math.sin(rel) * Math.cos(se), Ly = Math.sin(se) + 0.3, Lz = -Math.sign(cb) * Math.pow(Math.abs(cb), 2.5) * Math.cos(se) + 0.1 * (1 - Math.max(0, back)); const Ln = Math.hypot(Lx, Ly, Lz); Lx /= Ln; Ly /= Ln; Lz /= Ln;
  const Lp = Math.hypot(Lx, Ly) || 1, Rx = Lx / Lp, Ry = Ly / Lp;
  const SHW = mix(U1, MI, 0.4), RIM = back > 0.3 ? R1 : R1, bk = Math.max(0, back);
  if (!pastel && Math.abs(cb) < 0.85) {
    // side-lit banks: classic cel clouds. Each puff is laid in shadow, then copies of the same puff shifted toward the
    // sun are painted inside it (mid, lit, highlight), so every light/shadow edge follows the puff's own round outline.
    let sx2 = Lx, sy2 = -Ly; const sl2 = Math.hypot(sx2, sy2) || 1; sx2 /= sl2; sy2 /= sl2;
    const shiftK = 0.95 - 0.55 * Lz;                                       // front light: small shift (big lit area)
    for (const m of M) {
      const P = lobe(m.x, m.y, m.R); for (const [bx, by, br] of m.bumps) P.addPath(lobe(bx, by, br));
      const hv = cl((base - m.y) / Hp), side2 = cl(((cx - m.x) / (Wp / 2)) * -Math.sign(Lx) * 0.5 + 0.5) * 2 - 1;
      const dl = m.R * shiftK * (1 - 0.32 * side2) * (1 - 0.12 * cb);
      const shB = mix(mix(U2, U1, 0.25 + 0.75 * hv), SHW, 0.12 + 0.3 * fr);
      k.save(); k.fillStyle = css(shB); k.fill(P); k.clip(P);
      const tone = (f: number, c0: RGB) => { k.save(); k.translate(sx2 * dl * f, sy2 * dl * f); k.fillStyle = css(c0); k.fill(P); k.restore(); };
      tone(0.82, mix(shB, MI, 0.55));                                        // half tone next to the terminator
      tone(1.0, mix(MI, R2, 0.55));                                          // the lit side
      tone(1.0 + 0.55 * (1 - Math.max(0, Lz)), R2);                          // gold
      tone(1.0 + 1.1 * (1 - Math.max(0, Lz)) + 0.35, mix(R1, R2, 0.22));      // cream highlight along the sun-side edge
      // underside: the bottom of each puff dims a little toward the base
      const ug = k.createLinearGradient(0, m.y - oy, 0, m.y - oy + m.R * 1.1); ug.addColorStop(0, css(U2, 0)); ug.addColorStop(1, css(U2, 0.22));
      k.fillStyle = ug; k.fillRect(0, m.y - oy, lw, m.R * 1.2);
      k.restore();
    }
  } else {
  const out = k.createImageData(lw, lh), O = out.data;
    const sst = (a: number, b2: number, x: number) => { const t = cl((x - a) / (b2 - a)); return t * t * (3 - 2 * t); };
    for (let y = 1; y < lh - 1; y++) {
      const hv = cl((base - (y + oy)) / Hp);
      const shBase = scl(mix(mix(U2, U1, 0.25 + 0.75 * hv), SHW, 0.12 + 0.3 * fr), 1 - 0.26 * shadow);
      for (let x = 1; x < lw - 1; x++) {
        const i = y * lw + x, a = MA[i * 4];
        if (a === 0) continue;
        const dzdx = (Hs[i + 1] - Hs[i - 1]) * 0.5, dzdy = (Hs[i + lw] - Hs[i - lw]) * 0.5;
        let nx = -dzdx, ny = dzdy, nz = 1; const nn = Math.hypot(nx, ny, nz); nx /= nn; ny /= nn; nz /= nn;
        // the whole bank: its sun-side half lit, the far half in shadow (a broad bias, so small bulges don't flicker)
        const sideU = cl(((cx - (x + ox)) / (Wp / 2)) * -Math.sign(Lx) * 0.5 + 0.5) * 2 - 1;
        const ndl = nx * Lx + ny * Ly + nz * Lz + 0.32 * Math.abs(Lx) * sideU + 0.15 * cb * (1 - bk ** 4) - 0.16 * shadow;   // clouds nearer the sun burn brighter
        const b3 = bk ** 3, lit = sst(0 + 0.12 * b3, 0.15 + 0.12 * b3, ndl), hi = sst(0.38, 0.66, ndl), mid = sst(0.12, 0.32, ndl);   // a wider cel edge, three tones   // backlit: no stray lit shards
        const ao = cl((Hb[i] - Hs[i]) / (unit * 0.22));
        const litC = mix(mix(MI, R2, mid), mix(R1, R2, 0.22), hi);       // capped below white so the form survives the bloom
        let c = mix(shBase, litC, lit);
        c = scl(c, 1 - 0.14 * ao);
        const rim = Math.pow(1 - nz, 2.2) * cl(nx * Rx + ny * Ry) * (0.55 + 0.9 * bk);
        c = mix(c, RIM, cl(rim * 1.5));
        if (pastel) {
          // Raking light across the bank, with a cooler, denser base.
          const light = nx * Rx + ny * Ry + 0.48 * sideU + 0.33 * fr * nz + 0.55 * hv - 0.33 - 0.3 * ao;
          const shade = mix(U2, MI, hv);
          const gold = mix(R2, R1, sst(0.22,0.94,light));
          c = mix(shade, gold, sst(-0.42,0.4,light) * sst(0,0.32,hv));
          c = mix(c, RIM, cl(rim * 1.35));
          c = mix(c, U1, 0.23 * fr);
        }
        const j = i * 4; O[j] = c[0]; O[j + 1] = c[1]; O[j + 2] = c[2]; O[j + 3] = a;
      }
    }
    k.putImageData(out, 0, 0);
  }
  // a closed, rounded underside (user, 2026-12-14: no bottoms cut flat in mid-air): the base is a soft row of small
  // hanging lobes that curls up at both ends, so every cloud reads as a whole volume
  const ph = r() * 10, ub = new Path2D(); ub.moveTo(-2, lh + 2);
  for (let x = -2; x <= lw + 2; x += 2) {
    const u = Math.min(1, Math.abs((x + ox - cx) / (Wp / 2)));
    const lift = Hp * 0.3 * Math.pow(u, 2.4), lump = unit * 0.32 * Math.sqrt(Math.abs(Math.sin(x / (unit * 1.1) + ph))) * (1 - u * 0.6);
    ub.lineTo(x, base - oy - lift + unit * 0.12 + lump);
  }
  ub.lineTo(lw + 2, lh + 2); ub.closePath();
  k.save(); k.globalCompositeOperation = 'destination-out'; k.filter = `blur(${Math.max(1, unit * 0.06).toFixed(1)}px)`; k.fill(ub); k.restore();
  k.globalCompositeOperation = 'source-atop';
  const bg = k.createLinearGradient(0, base - oy - Hp * 0.32, 0, base - oy + unit * 0.4);
  bg.addColorStop(0, css(U2, 0)); bg.addColorStop(1, css(U2, 0.5 * (1 - 0.4 * fr)));
  k.fillStyle = bg; k.fillRect(0, 0, lw, lh);
  if (P.time==='sunset' && back > 0.55) { k.fillStyle = `rgba(255,186,122,${0.12 * back})`; k.fillRect(0, 0, lw, lh); }   // warm glow near the sun
  // translucency: thin parts (edges, the gaps between lobes) let the sun through, warm and see-through
  if (trans > 0) {
    const tb = mk(lw, lh), tk2 = tb.getContext('2d')!; tk2.filter = `blur(${(unit * 2.2).toFixed(1)}px)`; tk2.drawImage(lc, 0, 0);
    const TB = tk2.getImageData(0, 0, lw, lh).data;
    const im = k.getImageData(0, 0, lw, lh), Q = im.data;
    for (let q = 0; q < lw * lh; q++) {
      const a0 = Q[q * 4 + 3]; if (!a0) continue;
      const th = cl((TB[q * 4 + 3] / 255 - 0.35) / 0.5), thin = 1 - th * th * (3 - 2 * th);
      const gl = Math.min(1, thin * trans * 1.2); Q[q * 4] += (R1[0] - Q[q * 4]) * gl; Q[q * 4 + 1] += (R1[1] - Q[q * 4 + 1]) * gl * 0.95; Q[q * 4 + 2] += (R1[2] - Q[q * 4 + 2]) * gl * 0.8;
      Q[q * 4 + 3] = a0 * (1 - trans * (0.18 + 0.6 * thin));
    }
    k.putImageData(im, 0, 0);
  }
  // a soft atmospheric mist the base sits in (drawn behind the cloud, so it never covers the lit tops)
  k.globalCompositeOperation = 'destination-over';
  const mc = mix(skyProf(baseEl + 0.5), mix(MI, U2, 0.5), 0.35);
  for (let i = 0, n = Math.round(lw / (unit * 0.9)); i < n; i++) {
    const bx = lw * (0.15 + 0.7 * r()), rx = unit * (1.2 + r() * 1.6), ry = unit * (0.25 + r() * 0.25), by = base - oy - ry * (0.6 + r() * 1.2);
    k.save(); k.translate(bx, by); k.scale(1, ry / rx);
    const eg = k.createRadialGradient(0, 0, 0, 0, 0, rx); eg.addColorStop(0, css(mc, 0.16)); eg.addColorStop(1, css(mc, 0));
    k.fillStyle = eg; k.fillRect(-rx, -rx, 2 * rx, 2 * rx); k.restore();
  }
  k.globalCompositeOperation = 'source-atop';
  const hz = cl(haze + 0.06 * Math.max(0, 6 - hDeg));
  if (hz > 0) { k.fillStyle = css(skyProf(baseEl + hDeg * 0.3), hz); k.fillRect(0, 0, lw, lh); }
  k.globalCompositeOperation = 'source-over';
  if (pastel) {
    // Seeded turbulence in paint space keeps the broken edges stable through a pan.
    const random = rng(seed + 730);
    const field = Float32Array.from({length: 65536}, () => random() - 0.5);
    const noise = (x: number, y: number, scale: number) => {
      const u = x / scale, v = y / scale, i = Math.floor(u), j = Math.floor(v);
      const a = u-i, b = v-j, p = i + 257*j;
      return (1-b)*((1-a)*field[p&65535]+a*field[(p+1)&65535])
        + b*((1-a)*field[(p+257)&65535]+a*field[(p+258)&65535]);
    };
    const warp = (x: number, y: number) => 29*noise(x,y,36)+15*noise(x,y,15)+7*noise(x,y,6)+4*noise(x,y,2);
    const src = k.getImageData(0,0,lw,lh).data, dst = k.createImageData(lw,lh);
    for (let y=0; y<lh; y++) for (let x=0; x<lw; x++) {
      const sx = Math.round(x+warp(x,y)), sy = Math.round(y+warp(x+431,y));
      if (sx<0 || sx>=lw || sy<0 || sy>=lh) continue;
      const i = 4*(y*lw+x), j = 4*(sy*lw+sx);
      const wash = 14*noise(x,y,12)+9*noise(x,y,4);
      for (let ch=0; ch<3; ch++) dst.data[i+ch] = src[j+ch]+wash;
      dst.data[i+3] = src[j+3]*cl((base-oy-y+Hp*0.09)/(0.27*Hp));
    }
    k.putImageData(dst,0,0);
  }
  wrapAt(ox + lw / 2, lw / 2, (xc) => g.drawImage(lc, xc - lw / 2, oy));
}

export function paintClouds(pastel=true){
  const c=mk(FW,SKY.h),g=c.getContext('2d')!;
  for(const b of [...B.clouds].sort((a,b)=>a.height-b.height))
    cumulus(g,SKY,b.az,b.base,b.width,b.height,b.seed,0,b.translucency,0,pastel);
  return c;
}
const foliageRamp=[0,.06,.14,.25,.42,.67,.95].map(t=>css(mix(hex(P.shadowFoliage),hex(P.sunlitFoliage),t)));
export type TreeSet = HTMLCanvasElement[][];        // [variant][light class: 0 backlit, 1 side, 2 front-lit]
const TREE_DEFS: [string, number, 'dusk' | 'duskDeep'][] = [['oak', 0, 'dusk'], ['oak', 3, 'dusk'], ['linden', 1, 'dusk'], ['spread', 2, 'dusk'], ['gold', 1, 'dusk'], ['fir', 0, 'duskDeep'], ['pine', 1, 'duskDeep'], ['poplar', 0, 'duskDeep']];
/** Trees grown from the photo join the set after the classic sprites. */
export const grown:string[]=[];
const variantOf=(name:string)=>grown.includes(name)?TREE_DEFS.length+grown.indexOf(name):TREE_DEFS.findIndex(([key])=>key===name);
/** Species sprites retinted to the current palette; three lighting versions of each */
export let variantSeed = B.seed, density = 1;
export function foliageSettings(seed:number, mult:number){ variantSeed=seed; density=mult; }
export function buildTrees(pastel = true, only = -1): TreeSet {
  return TREE_DEFS.map(([id, seed, leaf], variant) => {
    if (![...B.forests,...(B.bank?.trees??[])].some(z=>z.species.some(k=>k===id))) return [];
    if (only >= 0 && variant !== only) return [];
    const sp: Species = {...SPECIES[id], dens:(SPECIES[id].dens ?? 1)*density, leaf, accent: undefined};
    const big = buildTree(seed + variantSeed, sp), t = mk(720, 1280), tk = t.getContext('2d')!;
    tk.drawImage(big, 0, 0, 720, 1280);
    return [0, 1, 2].map((cls) => {
      const sprite = clumpShade(t, cls as 0 | 1 | 2, pastel);
      if (pastel) foliage(sprite, variant, cls, foliageRamp);
      return sprite;
    });
  });
}

/** painted-bush shading: the leaf speckle is calmed, then every clump is lit as one blob (normals from the foliage
 *  density blurred at clump scale): a flat shadow side, an olive half-tone, a gold lit side and a rim toward the sun.
 *  Tree space has the sun on the left (drawTree flips the tree when the sun is on the right). */
function clumpShade(t: HTMLCanvasElement, cls: 0 | 1 | 2, pastel: boolean) {
  const W = 720, H = 1280;
  const soft = mk(W, H), sk = soft.getContext('2d')!; sk.filter = 'blur(1.8px)'; sk.drawImage(t, 0, 0);
  const blurA = (rad: number) => { const c = mk(W, H), k = c.getContext('2d')!; k.filter = `blur(${rad}px)`; k.drawImage(t, 0, 0); return k.getImageData(0, 0, W, H).data; };
  const A0 = blurA(3), A1 = blurA(24), A2 = blurA(64), S = sk.getImageData(0, 0, W, H).data;
  // watercolour paper and pigment: seeded value noise at a granulation scale and a wash (blotch) scale
  const vh = (x: number, y: number) => { const v = Math.sin(x * 127.1 + y * 311.7 + cls * 17.3) * 43758.5453; return v - Math.floor(v); };
  const vn = (x: number, y: number, sc: number) => { const fx = x / sc, fy = y / sc, ix = Math.floor(fx), iy = Math.floor(fy), u = fx - ix, w = fy - iy, su = u * u * (3 - 2 * u), sw = w * w * (3 - 2 * w);
    return (vh(ix, iy) * (1 - su) + vh(ix + 1, iy) * su) * (1 - sw) + (vh(ix, iy + 1) * (1 - su) + vh(ix + 1, iy + 1) * su) * sw; };
  const L = [[-0.3, 0.45, -0.84], [-0.9, 0.38, 0.1], [-0.88, 0.36, 0.3]][cls]; const Ln = Math.hypot(L[0], L[1], L[2]); const [Lx, Ly, Lz] = L.map((v) => v / Ln);
  const Lp = Math.hypot(Lx, Ly), Rx = Lx / Lp, Ry = Ly / Lp;
  const SHV = hex(P.shadowTint), SH = mix(hex('#263324'), hex('#3a3764'), 0.32), SH2 = mix(hex('#38472e'), hex('#4a4470'), 0.2), MID = hex('#5a6638'), LIT = hex(pastel ? '#af914e' : '#d4a652'), HI = hex('#f5d47a');
  const sst = (a: number, b: number, x: number) => { const u = cl((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const out = new ImageData(W, H), O = out.data;
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x, aSm = Math.round(255 * Math.min(1, Math.max(0, (A0[i * 4 + 3] - 70) / 70)));   // gaps closed, smooth clump outline
    // leafy edge (user, 2026-12-14: not a smooth blob): deep inside the clump the closed outline, toward its rim the
    // engine's own leaves, so the silhouette breaks into leaf clusters and single leaves
    const inner = Math.min(1, Math.max(0, (A1[i * 4 + 3] / 255 - 0.62) / 0.25)), leafA = Math.min(1, Math.max(0, (S[i * 4 + 3] - 50) / 90));
    const a = Math.round(Math.max(aSm * inner, 255 * leafA * Math.min(1, aSm / 255 + 0.35)));
    if (a < 8) continue;
    const h = (j: number) => 0.6 * A1[j * 4 + 3] + 0.4 * A2[j * 4 + 3];
    const dzdx = (h(i + 1) - h(i - 1)) * 0.5 * 0.09, dzdy = (h(i + W) - h(i - W)) * 0.5 * 0.09;
    let nx = -dzdx, ny = dzdy, nz = 1; const nn = Math.hypot(nx, ny, nz); nx /= nn; ny /= nn; nz /= nn;
    const ndl = nx * Lx + ny * Ly + nz * Lz;
    const lit = sst(-0.06, 0.12, ndl), mid = sst(0.2, 0.42, ndl), hi = sst(0.58, 0.74, ndl);
    let c = mix(mix(SH, SH2, sst(-0.4, -0.05, ndl)), mix(MID, mix(LIT, HI, hi), mid), lit);
    const lum = (S[i * 4] * 0.3 + S[i * 4 + 1] * 0.59 + S[i * 4 + 2] * 0.11) / 255;     // a little of the leaf detail
    c = scl(c, 0.93 + 0.12 * lum);
    const rim = Math.pow(1 - nz, 1.4) * cl(nx * Rx + ny * Ry + 0.25) * [3.2, 1.0, 0.5][cls];
    c = mix(c, HI, cl(rim));
    let ex = -(A0[(i + 1) * 4 + 3] - A0[(i - 1) * 4 + 3]), ey = A0[(i + W) * 4 + 3] - A0[(i - W) * 4 + 3]; const el2 = Math.hypot(ex, ey) || 1; ex /= el2; ey /= el2;
    const edge = cl((a - A1[i * 4 + 3] * 0.9) / 255 * 3) * cl(ex * Rx + ey * Ry + 0.15) * sst(120, 230, a);      // the outer edge toward the sun
    c = mix(c, cls === 0 ? hex('#f0c060') : HI, cl(edge * [0.95, 0.7, 0.4][cls]));
    // depth: holes between leaf clusters fall into violet shade, and each cluster drops a shadow on the leaves
    // on its side away from the sun (sampled from the leaf mass a little way toward the sun)
    const at = (dx: number, dy: number) => { const xx = Math.min(W - 1, Math.max(0, Math.round(x + dx))), yy = Math.min(H - 1, Math.max(0, Math.round(y + dy))); return A1[(yy * W + xx) * 4 + 3] / 255; };
    const sxp = Rx, syp = -Ry;                                                     // screen step toward the sun
    const here = A0[i * 4 + 3] / 255;
    // big leaf masses toward the sun throw a violet shadow over the clusters behind and below them
    const cast = sst(0.06, 0.2, Math.max(at(sxp * 34, syp * 34), at(sxp * 52, syp * 52)) - at(0, 0));
    const away = 1 - sst(-0.05, 0.38, ndl);                                                           // surface turned from the sun
    const shAmt = cl(Math.max(cast * 0.95, away * 0.85)) * sst(60, 200, a) * [0.88, 0.95, 0.85][cls] * Math.max(here, leafA * 0.8);
    const mul: RGB = [c[0] * SHV[0] / 255, c[1] * SHV[1] / 255, c[2] * SHV[2] / 255];
    c = mix(c, mix(SHV, mul, 0.3), shAmt * (pastel ? 0.78 : 1));
    // watercolour: pigment pools darker along each light/shade boundary (a wet edge) and along the clump's shaded rim,
    // granulates in the shade, and the wash varies a little in hue across the crown; sun-flecks on the lit side
    const wet = 4 * lit * (1 - lit), rimP = (1 - lit) * Math.min(1, Math.max(0, (0.8 - A1[i * 4 + 3] / 255) / 0.4));
    c = scl(c, 1 - 0.16 * wet - 0.14 * rimP);
    const gr = vn(x, y, 7) * 0.5 + vn(x, y, 18) * 0.5, wash = vn(x + 300, y, 70);
    c = scl(c, 0.94 + 0.12 * gr * (0.6 + 0.4 * (1 - lit)) );
    c = mix(c, [c[0] * 0.9, c[1] * 0.94, c[2] * 1.12] as RGB, cl(wash * 1.4 - 0.3) * 0.5);
    const fleck = lit * cl((vn(x + 90, y + 40, 26) - 0.6) * 3) * [0.2, 0.28, 0.22][cls];
    c = mix(c, HI, fleck);
    if (pastel) {
      // Matte underpainting. Reserve high values for small groups of leaves.
      const value = 0.28*lum + 0.29*mid + 0.2*lit + 0.22*wash - 0.34*shAmt;
      c = mix(hex(P.shadowFoliage), mix(hex(P.shadowFoliage),hex(P.sunlitFoliage),.48), cl(value));
      c = mix(c, hex(P.sunlitFoliage), cl(edge*0.48 + rim*0.36));
    }
    const j = i * 4; O[j] = Math.min(255, c[0]); O[j + 1] = Math.min(255, c[1]); O[j + 2] = Math.min(255, c[2]); O[j + 3] = a;
  }
  const o = mk(W, H); o.getContext('2d')!.putImageData(out, 0, 0);
  return o;
}
export function treeIndex(name:string){return TREE_DEFS.findIndex(([id])=>id===name)}
export const TREE_BASE = 1066, TREE_TOP = 230;            // tree canvas: trunk base row, about the crown top

// Coordinates may cross north. Keep control points in increasing unwrapped order.
function contour(points:Point[],az:number){
  const first=points[0],last=points[points.length-1];
  const x=first.az+((az-first.az)%360+360)%360;
  if(x>last.az)return last.el+(first.el-last.el)*(x-last.az)/(first.az+360-last.az);
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i];
    if(x<=b.az)return a.el+(b.el-a.el)*(x-a.az)/(b.az-a.az);
  }
  return first.el;
}

export function paintFar(trees:TreeSet,pastel=true){
  const c=mk(FW,FAR.h),g=c.getContext('2d')!,rand=rng(B.seed);
  const {ridge,snowline}=B.mountains;
  if(!ridge.length)return c;
  const line=(az:number)=>contour(ridge,az)+.08*Math.sin(az*D*481)+.04*Math.sin(az*D*1520);
  const shadow=hex(P.rock),sunlit=hex(P.rockLit);
  let top=c.height;
  for(let x=0;x<FW;x++){
    const a=x/PX,h=line(a),y=rowOf(FAR,h);
    const slope=line(a+.6)-line(a-.6);
    const light=cl(.25-slope*lightAt(a).side);
    top=Math.min(top,y);
    g.fillStyle=css(mix(shadow,sunlit,light*.23));
    g.fillRect(x,y,1,c.height-y);
    const ice=B.mountains.glacier;
    if(ice && snowline!==null && B.mountains.snowShade){
      const fall=ice.drop*Math.exp(-Math.pow((a-ice.az)/ice.width,2));
      const edge=snowline-fall+.46*Math.sin(a*1.67)+.24*Math.sin(a*5.43)+.09*Math.sin(a*22);
      const exposed=cl(.12+.86*light+.23*Math.sin(a*3.6));
      const ribbon=.4*Math.sin(a*2.7)+.21*Math.sin(a*7)+.09*Math.cos(a*19.);
      const boundary=edge+ribbon*.42+.31*Math.cos(a*1.26);
      g.fillStyle=css(mix(shadow,sunlit,exposed*.46),.45);
      g.fillRect(x,y,1,Math.max(0,rowOf(FAR,boundary-1.4)-y));
      g.fillStyle=css(mix(hex(B.mountains.snowShade),hex(P.snow),exposed));
      g.fillRect(x,y,1,Math.max(0,rowOf(FAR,boundary)-y));
    }
  }
  g.globalCompositeOperation='source-atop';
  for(let pass=0;pass<5;pass++){
    for(let x=0;x<FW;x+=2+rand()*9){
      const az=x/PX,h=line(az),slope=line(az+1)-line(az-1);
      const y=rowOf(FAR,h)+pass*rand()*79;
      const dx=(slope>0?-1:1)*(10+rand()*90),dy=20+rand()*70;
      const lit=dx*lightAt(az).side>0;
      g.fillStyle=css(lit?sunlit:shadow,.16+rand()*.21);
      if(B.mountains.glacier){
        const snowFace=elOfRow(FAR,y)>snowline!-.6;
        g.fillStyle=css(lit?(snowFace?hex(P.snow):sunlit):shadow,
          (lit?.26:.18)*(.7+.3*Math.sin(az*4.7)));
      }
      g.beginPath();g.moveTo(x,y);g.lineTo(x+dx,y+dy);
      g.lineTo(x+dx*.35+rand()*15,y+dy*.64);g.closePath();g.fill();
      if(snowline===null||elOfRow(FAR,y)<snowline-.85*rand()-1.55*Math.exp(-Math.pow((az-B.camera.az)/3.6,2))||rand()>(lit?.83:.31))continue;
      const length=.14+.51*rand();
      g.fillStyle=css(mix(hex(P.hazeColor),hex(P.snow),lit?.98:.18),lit?.93:.62);
      g.beginPath();g.moveTo(x,y);
      for(let i=1;i<=6;i++){
        const u=length*i/6;
        g.lineTo(x+dx*u+rand()*6,y+dy*u);
      }
      g.lineTo(x+dx*length*.31+5,y+dy*length*.43);
      g.lineTo(x+rand()*12,y+2);g.fill();
    }
  }
  if(B.mountains.glacier){
    // Thin, broken ledges follow the fall line across the broad snow planes.
    for(let i=0;i<11500;i++){
      const az=B.camera.az+(rand()-.5)*46;
      const y=rowOf(FAR,line(az))+Math.pow(rand(),1.45)*208;
      const dir=line(az+.6)>line(az-.6)?-1:1;
      const w=2+rand()**2*23;
      const bright=dir*lightAt(az).side>0 && rand()>.33;
      g.fillStyle=css(bright?hex(P.snow):shadow,.07+rand()*.37);
      dab(g,colOf(az),y,w,.4+rand()*2.3,dir*w*(.17+rand()*1.12));
    }
  }
  const mist=g.createLinearGradient(0,top,0,rowOf(FAR,0));
  mist.addColorStop(0,css(hex(P.hazeColor),.12));
  mist.addColorStop(1,css(hex(P.hazeColor),.82));
  g.fillStyle=mist;g.fillRect(0,0,FW,c.height);
  return c;
}

// Broken flat-brush marks shared by hills and the perspective ground.
export function dab(g:C2,x:number,y:number,w:number,h:number,rise:number){
  g.beginPath();g.moveTo(x-w,y-rise);
  g.lineTo(x-w*.58,y-h-rise*.55);g.lineTo(x+w*.17,y-h*.76+rise*.17);
  g.lineTo(x+w,y+rise);g.lineTo(x+w*.7,y+h*.5+rise*.7);
  g.lineTo(x-w*.26,y+h-rise*.26);g.closePath();g.fill();
}
// Keep the veil on previously painted ground. The next belt occludes its lower edge.
function ridgeMist(g:C2,index:number,yAt:(x:number)=>number){
  if(!index || !B.forests.some(z=>z.hill<index))return;
  const tint=mix(hex(P.hazeColor),hex(P.time==='daylight'?'#adf6ff':P.cloudLit),.48);
  g.save();
  g.globalCompositeOperation='source-atop';
  for(const zone of B.forests.filter(z=>z.hill===index)){
    const spread=PX*(1.8+zone.height);
    for(let x=zone.start*PX;x<zone.end*PX;x+=2){
      const y=yAt(x)-zone.height*PX*.6+6*Math.sin(x*.025);
      const fade=cl(Math.min(x-zone.start*PX,zone.end*PX-x)/(spread*.8));
      const opacity=fade*(.32+.07*Math.sin(x*.017))*cl(1-zone.inset*.23);
      const wash=g.createLinearGradient(0,y-spread,0,y+spread*.52);
      wash.addColorStop(0,css(tint,0));
      wash.addColorStop(.55,css(tint,opacity));
      wash.addColorStop(1,css(tint,0));
      g.fillStyle=wash;
      g.fillRect(colOf(x/PX),y-spread,2,spread*1.53);
    }
  }
  g.restore();
}

// Secondary woodland fingers descend from adjoining belts into open slopes.
// Paint a single connected shadow beneath each grove before the individual crowns.
function understory(g:C2,trees:TreeSet,index:number,yAt:(x:number)=>number){
  const random=rng(B.seed+731*index);
  const clearing=!B.forests.some(z=>z.hill===index);
  const zones=B.forests.filter(z=>z.hill===index || (clearing && Math.abs(z.hill-index)===1));
  for(const zone of zones){
    const fringe=zone.hill!==index;
    const treeIds=zone.species.map(variantOf);
    const span=zone.end-zone.start;
    const count=Math.ceil(span*(fringe?1.17:1.72));
    for(let j=0;j<count;j++){
      const az=zone.start+span*(j+random())/count;
      const x=az*PX;
      const bank=zone.inset*(1+.29*Math.sin(az*.42));
      const drop=fringe ? -.18+random()**2*1.38 :
        bank+zone.depth*(j%3===0 ? -.12+.21*random() : .72+.42*random());
      const groundY=yAt(x)+drop*PX;
      const size=zone.height*PX*(fringe ? .29 : .35)*(.62+random()*1.13);
      const width=size*(.72+random()*2.71);
      const slope=(yAt(x+16)-yAt(x-16))/42+.26*(random()-.5);
      // Seat each grove on the terrain, including both ends of a steep contour.
      const y=Math.max(groundY,yAt(x)+size*.37,yAt(x-width)+width*slope+size*.27,
                       yAt(x+width)-width*slope+size*.27);
      wrapAt(colOf(az),width+size,cx=>{
        g.fillStyle=css(hex(P.shadowTint),.31);
        dab(g,cx-size*.4,y+size*.09,width*1.21,size*.24,width*slope);
        g.fillStyle=css(mix(hex(P.shadowFoliage),hex(P.hazeColor),.14),.87);
        dab(g,cx,y-size*.22,width,size*.33,width*slope);
      });
      for(let k=0;k<24;k++){
        const f=2*random()-1;
        const h=size*(1-.47*f*f)*(.56+.87*random());
        const sprite=trees[treeIds[Math.floor(random()*treeIds.length)]][random()<zone.exposure?2:0];
        const scale=h/(TREE_BASE-TREE_TOP);
        const base=Math.max(yAt(x+f*width)+.14*h,y+f*width*slope+size*((k/24-.56)*.53+.16*Math.sin(f*6+j)));
        wrapAt(colOf(az+f*width/PX),size,u=>{
          g.save();g.translate(u,base);g.scale(lightAt(az).side>0?-scale:scale,scale);
          g.drawImage(sprite,-360,-TREE_BASE);g.restore();
        });
      }
    }
  }
}

function terrainBand(g:C2,trees:TreeSet,index:number,behind:C2[]=[g]){
  const hill=B.hills[index],rand=rng(B.seed+133*index);
  const el=(a:number)=>contour(hill.contour,a)+.11*Math.sin(a*D*111)+.05*Math.cos(a*D*337);
  const yAt=(x:number)=>rowOf(NEAR,el(x/PX));
  for(const back of behind)ridgeMist(back,index,yAt);
  const shade=hex(hill.shade),lit=hex(hill.lit);
  g.save();g.beginPath();g.moveTo(0,NEAR.h);
  for(let x=0;x<=FW;x+=2)g.lineTo(x,yAt(x));
  g.lineTo(FW,NEAR.h);g.closePath();g.clip();
  g.fillStyle=css(mix(shade,lit,.46));g.fillRect(0,0,FW,NEAR.h);
  for(let i=0;i<32000;i++){
    const x=rand()*FW,y=yAt(x)+rand()*430;
    const w=(i<9000?135:33)*(.19+rand()),h=w*(.06+rand()*.23);
    const slope=(yAt(x+25)-yAt(x-25))/50;
    const value=cl(.45+.22*Math.cos(.014*x+.041*y)+.17*Math.sin(.023*x-.012*y)+.3*slope+.28*(rand()-.5));
    g.fillStyle=css(mix(shade,lit,value),.68);
    dab(g,x,y,w,h,w*(.59*slope+.14*(rand()-.5)));
  }
  g.restore();
  for(const zone of B.forests.filter(z=>z.hill===index)){
    const ids=zone.species.map(variantOf);
    const rows=Math.ceil(zone.depth/(.38*zone.height));
    for(let j=0;j<=rows;j++){
      for(let a=zone.start;a<zone.end;a+=zone.height*(.09+.19*rand())){
        // Stagger the outer edge of every row so stands end in receding crowns.
        const distance=Math.min(a-zone.start,zone.end-a);
        const fade=cl(distance/Math.min((zone.end-zone.start)*.32,zone.height*6));
        const height=zone.height*(.56+.81*rand())*PX*(.81+.22*Math.sin(a*.97));
        const size=height*(.29+.71*fade);
        const level=el(a)-zone.inset*(1+.29*Math.sin(a*.42))-zone.depth*j/rows+.28*Math.sin(a*1.2)+.16*Math.sin(a*4);
        const y=Math.max(yAt(a*PX)+size*.12,rowOf(NEAR,level)+rand()*size*.28);
        const edge=.5+.36*Math.sin(7*j+index)+.12*Math.sin(3*a);
        if(fade<edge*.85)continue;
        const id=ids[Math.floor(rand()*ids.length)];
        const sprite=trees[id][rand()<zone.exposure?2:0];
        const scale=size/(TREE_BASE-TREE_TOP);
        wrapAt(colOf(a),size,x=>{
          g.save();g.translate(x,y);g.scale(lightAt(a).side>0?-scale:scale,scale);
          g.drawImage(sprite,-360,-TREE_BASE);g.restore();
        });
      }
    }
  }
  understory(g,trees,index,yAt);
  if(index<B.hills.length-1){
    g.globalCompositeOperation='source-atop';
    g.fillStyle=css(hex(P.hazeColor),index===0?.13:.035);g.fillRect(0,0,FW,NEAR.h);
    g.globalCompositeOperation='source-over';
  }
}
/** Every hill on its own canvas, back to front, so the camera can slide between them. */
export function paintHills(trees:TreeSet){
  const pages=B.hills.map(()=>mk(FW,NEAR.h).getContext('2d')!);
  B.hills.forEach((_,i)=>{
    terrainBand(pages[i],trees,i,i?[pages[i-1]]:[]);
    // Aerial haze accumulates on the layers already behind this one.
    if(i<B.hills.length-1)for(const g of pages.slice(0,i)){
      g.save();g.globalCompositeOperation='source-atop';g.fillStyle=css(hex(P.hazeColor),i===0?.13:.035);
      g.fillRect(0,0,FW,NEAR.h);g.restore();
    }
  });
  return pages.map(g=>g.canvas);
}
export function paintNear(trees:TreeSet,pastel=true){
  const c=mk(FW,NEAR.h),g=c.getContext('2d')!;
  B.hills.forEach((_,i)=>terrainBand(g,trees,i));
  return c;
}
