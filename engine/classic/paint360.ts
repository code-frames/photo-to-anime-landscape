// Sunset panorama. Four painted bands form three depth groups.
//   1. sky dome (gradient, sun, sunbeams, cirrus) + a separate cloud layer (sculpted cumulus)
//   2. far ground: misty mountain ridges and the far town, drenched in golden-lavender haze
//   3. near ground: the near town (pitched tiled roofs, apartments, poles) and golden-hour trees from the tree engine
// Columns are compass azimuth (N 0, E 90, S 180, W 270; the sun is low in the west), rows are linear in tan(elevation),
// so each band maps exactly onto a cylinder round the eye. Everything is seeded: painted once, same every render.
// Seamless wrap: noise is periodic in azimuth (integer frequencies) and anything crossing 0/360 is drawn twice.
import {foliage, roofPaint} from '../foreground';
import {rng} from '../grass';
import {buildTree, Species} from '../paintTree2';
import {SPECIES} from '../species';

export const PX = 32, FW = 360 * PX, D = Math.PI / 180, PXT = PX / D;
export const EYE = 17.2;                         // eye height above the street (m): a roof four storeys up
export const SUN = {az: 270, el: 4.3};
export type Band = {lo: number; hi: number; h: number};
const band = (lo: number, hi: number): Band => ({lo, hi, h: Math.ceil((Math.tan(hi * D) - Math.tan(lo * D)) * PXT)});
export const SKY = band(-8, 40), FAR = band(-5, 9), NEAR = band(-34, 7);
export const rowOf = (b: Band, el: number) => (Math.tan(b.hi * D) - Math.tan(el * D)) * PXT;
const elOfRow = (b: Band, y: number) => Math.atan(Math.tan(b.hi * D) - y / PXT) / D;
export const colOf = (az: number) => (((az % 360) + 360) % 360) * PX;
const wrap180 = (a: number) => ((a % 360) + 540) % 360 - 180;
const elAt = (h: number, d: number) => Math.atan((h - EYE) / d) / D;

type RGB = [number, number, number];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const scl = (a: RGB, k: number): RGB => [a[0] * k, a[1] * k, a[2] * k];
const css = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const cl = (x: number) => Math.max(0, Math.min(1, x));
export const mk = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
type C2 = CanvasRenderingContext2D;

/** how the low sun lights a surface facing compass direction n: 1 square on, 0 edge-on or turned away */
const faceLit = (n: number) => cl(Math.cos((n - SUN.az) * D));
/** the same with a lift, for the cel ramp: faces at a grazing angle land on the half tone, not in full shadow */
const faceCel = (n: number) => cl(Math.cos((n - SUN.az) * D) * 0.85 + 0.3);
/** for something in direction az: side > 0 = the sun is to its right on screen; back > 0 = backlit (sun behind it) */
const lightAt = (az: number) => { const r = wrap180(SUN.az - az) * D; return {side: Math.sin(r), back: Math.cos(r)}; };
/** 0..1, how much a direction looks toward the sun */
const sunw = (az: number) => Math.pow((1 + Math.cos(wrap180(az - SUN.az) * D)) / 2, 1.6);
/** the golden-lavender aerial haze: gold mist toward the sun, dusty lavender-rose elsewhere */
const hazeCol = (az: number) => mix(hex('#b796a4'), hex('#e8b894'), sunw(az));

/** smooth noise periodic in azimuth (integer frequencies, so it wraps at 360), about -1..1 */
function pnoise(seed: number, f0: number, oct: number) {
  const r = rng(seed), T: [number, number, number][] = [];
  let a = 1, tot = 0;
  for (let o = 0; o < oct; o++) { T.push([Math.max(1, Math.round(f0 * 2 ** o * (0.8 + r() * 0.4))), r() * 6.283, a]); tot += a; a *= 0.5; }
  return (az: number) => T.reduce((s, [k, ph, w]) => s + w * Math.sin(k * az * D + ph), 0) / tot;
}
/** draw something centred at x, again one turn left / right if it crosses the 0/360 seam */
const wrapAt = (x: number, half: number, fn: (x: number) => void) => { fn(x); if (x - half < 0) fn(x + FW); if (x + half > FW) fn(x - FW); };
/** a horizontal gradient across the whole turn: colour as a function of azimuth */
function azGrad(g: C2, col: (az: number) => RGB, a: number) {
  const gr = g.createLinearGradient(0, 0, FW, 0);
  for (let az = 0; az <= 360; az += 6) gr.addColorStop(az / 360, css(col(az), a));
  return gr;
}

// =====================================================================================================================
// 1. SKY
// =====================================================================================================================
// two vertical profiles (elevation, colour): toward the sun and away from it, blended by direction
const SUNWARD: [number, string][] = [[-8, '#f6d2a2'], [0, '#fff5c8'], [3, '#ffe2a0'], [6.5, '#f2a46f'], [11.5, '#d88a6b'], [16.5, '#b07a88'], [21.5, '#6c6890'], [26.5, '#3a4a7a'], [33, '#28426e']];
const ANTI: [number, string][] = [[-8, '#d0a6a2'], [0, '#e6b6a8'], [3, '#d9a39e'], [7.5, '#b48b9c'], [12.5, '#7f7699'], [18.5, '#51608e'], [26, '#34497a'], [40, '#28426e']];
const skyProf = (P: [number, string][], el: number): RGB => {
  if (el <= P[0][0]) return hex(P[0][1]);
  for (let i = 1; i < P.length; i++) if (el <= P[i][0]) return mix(hex(P[i - 1][1]), hex(P[i][1]), (el - P[i - 1][0]) / (P[i][0] - P[i - 1][0]));
  return hex(P[P.length - 1][1]);
};

export function paintSky(pastel = false) {
  const b = SKY, c = mk(FW, b.h), g = c.getContext('2d')!;
  const img = g.createImageData(FW, b.h), d = img.data;
  const rs: RGB[] = [], ra: RGB[] = [], re: number[] = [];
  for (let y = 0; y < b.h; y++) { const el = elOfRow(b, y + 0.5); re.push(el); rs.push(skyProf(SUNWARD, el)); ra.push(skyProf(ANTI, el)); }
  const cw = new Float32Array(FW), cd = new Float32Array(FW);
  for (let x = 0; x < FW; x++) { const az = (x + 0.5) / PX; cw[x] = sunw(az); cd[x] = Math.abs(wrap180(az - SUN.az)); }
  for (let y = 0; y < b.h; y++) {
    const S = rs[y], A = ra[y], el = re[y], de = el - SUN.el;
    for (let x = 0; x < FW; x++) {
      const w = cw[x];
      let R = A[0] + (S[0] - A[0]) * w, G = A[1] + (S[1] - A[1]) * w, B = A[2] + (S[2] - A[2]) * w;
      const dz = cd[x];
      if (dz < 100) {
        // the sun's glow: a tight bright core, a wide soft halo, a broad warm wash along the horizon (screen blend)
        const dist = Math.hypot(dz, de);
        let a = 0.6 * Math.exp(-dist / 1.1) + 0.22 * Math.exp(-dist / 3) + 0.1 * Math.exp(-dist / 14);   // a small hot core, a medium halo
        a += 0.15 * Math.exp(-((dz / 38) ** 2)) * Math.exp(-Math.abs(el - 1) / 3.5);
        a = Math.min(1, a);
        R = 255 - (255 - R) * (1 - a * 1.0); G = 255 - (255 - G) * (1 - a * 0.9); B = 255 - (255 - B) * (1 - a * 0.62);
      }
      if (pastel) {
        const cool = cl((el-6)/15);
        R += (51-R)*cool*0.49; G += (86-G)*cool*0.46; B += (134-B)*cool*0.38;
      }
      const i = (y * FW + x) * 4; d[i] = R; d[i + 1] = G; d[i + 2] = B; d[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  cirrus(g, pastel);
  if (!pastel) scatterlets(g);
  else {
    // Broken streaks of distant vapour, grouped along the wind direction.
    const random = rng(197);
    for (const [az, el, span] of [[236,15,13],[256,16,9],[278,11,18],[261,6,8],[11,12,14],[64,8,9],[104,13,13],[190,11,14],[152,6,12]]) {
      g.save();
      g.translate(colOf(az), rowOf(b,el));
      g.rotate(0.17*Math.sin(az));
      for (let j=0;j<115;j++) {
        const t=random()-0.5, y=11*Math.sin(10*t)+random()*14;
        g.fillStyle=css(y<6 ? [255,220,174] : [182,136,146],0.04+random()*0.13);
        g.beginPath(); g.ellipse(t*span*PX,y,4+random()*31,1+random()*7,0,0,2*Math.PI); g.fill();
      }
      g.restore();
    }
  }
  // sunbeams: long soft rays fanning up and out from the low sun
  const sx = colOf(SUN.az), sy = rowOf(b, SUN.el), r = rng(505);
  g.save(); g.globalCompositeOperation = 'screen'; g.filter = 'blur(7px)';
  for (let i = 0; i < 13; i++) {
    const ang = -Math.PI * (0.06 + 0.88 * (i + r() * 0.8) / 13), len = (14 + r() * 26) * PX, wid = (0.5 + r() * 1.6) * PX;
    const ex = sx + Math.cos(ang) * len, ey = sy + Math.sin(ang) * len, nx = -Math.sin(ang) * wid / 2, ny = Math.cos(ang) * wid / 2;
    const lg = g.createLinearGradient(sx, sy, ex, ey), a = 0.05 + r() * 0.09;
    lg.addColorStop(0, `rgba(255,238,196,${a})`); lg.addColorStop(0.5, `rgba(255,226,176,${a * 0.5})`); lg.addColorStop(1, 'rgba(255,220,170,0)');
    g.fillStyle = lg; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex + nx, ey + ny); g.lineTo(ex - nx, ey - ny); g.closePath(); g.fill();
  }
  g.restore();
  // a contrail across the high north-east sky: a crisp core and a soft spread
  g.save(); g.lineCap = 'round';
  for (const [wd, a, bl] of [[16, 0.09, 5], [3.5, 0.38, 1.2]] as [number, number, number][]) {
    g.filter = `blur(${bl}px)`; g.strokeStyle = `rgba(255,236,232,${a})`; g.lineWidth = wd;
    g.beginPath(); g.moveTo(colOf(66), rowOf(b, 27)); g.quadraticCurveTo(colOf(84), rowOf(b, 23.5), colOf(104), rowOf(b, 17.5)); g.stroke();
  }
  g.restore();
  // a few crows: one loose flock against the glow in the west, a pair to the south
  const br2 = rng(606);
  for (const [az0, el0, n] of [[258, 9.5, 7], [196, 16, 2]] as [number, number, number][]) for (let i = 0; i < n; i++) {
    const bx = colOf(az0 + (br2() - 0.5) * 7), by = rowOf(b, el0 + (br2() - 0.5) * 3.2), sp = (0.18 + br2() * 0.2) * PX, up = (br2() - 0.3) * 0.5;
    g.strokeStyle = 'rgba(58,44,70,0.92)'; g.lineWidth = Math.max(1.4, sp * 0.13);
    g.beginPath(); g.moveTo(bx - sp, by - sp * (0.25 + up)); g.quadraticCurveTo(bx - sp * 0.45, by - sp * 0.42, bx, by);
    g.quadraticCurveTo(bx + sp * 0.45, by - sp * 0.42, bx + sp, by - sp * (0.25 + up)); g.stroke();
  }
  // the sun disc: crisp, luminous cream
  const sr = 1.3 * PX, sg = g.createRadialGradient(sx, sy, 0, sx, sy, sr);
  sg.addColorStop(0, '#ffffff'); sg.addColorStop(0.9, '#fffbea'); sg.addColorStop(0.97, 'rgba(255,246,214,0.85)'); sg.addColorStop(1, 'rgba(255,240,200,0)');
  g.fillStyle = sg; g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill();
  return c;
}

/** wispy high cirrus: combed fibres in the upper sky, lavender-white, warmer toward the sun */
function cirrus(g: C2, pastel: boolean) {
  const r = rng(808), b = SKY, flow = pnoise(77, 2, 2);
  g.save(); g.filter = pastel ? 'blur(6px)' : 'blur(1.3px)'; g.lineCap = 'round';
  for (let i = 0; i < 95; i++) {
    const az = r() * 360, el = 14 + r() * 25, w = sunw(az);
    if (Math.abs(wrap180(az - SUN.az)) < 14 && el < 18) continue;
    const x0 = colOf(az), y0 = rowOf(b, el), len = (4 + r() * 11) * PX * (el > 26 ? 1.3 : 1);
    const ang = -0.22 + flow(az) * 0.45 + (r() - 0.5) * 0.25, bend = (r() - 0.5) * 0.3 * len;
    const col = mix(hex('#dcd4ea'), hex('#ffd3b0'), cl(w * 0.9 + (el < 20 ? 0.15 : 0))), fib = 3 + (r() * 8 | 0), a0 = 0.08 + r() * 0.2;
    wrapAt(x0, len, (x) => {
      for (let f = 0; f < fib; f++) {
        const off = (r() - 0.5) * 22, l = len * (0.45 + r() * 0.55), s = (r() - 0.5) * len * 0.3;
        const ca = Math.cos(ang), sa = Math.sin(ang), px0 = x + ca * s - sa * off, py0 = y0 + sa * s + ca * off;
        g.strokeStyle = css(col, a0 * (0.5 + r() * 0.6)); g.lineWidth = (1 + r() * 3.2) * (pastel ? 2.2 : 1);
        g.beginPath(); g.moveTo(px0 - ca * l / 2, py0 - sa * l / 2);
        g.quadraticCurveTo(px0 - sa * bend, py0 + ca * bend, px0 + ca * l / 2, py0 + sa * l / 2); g.stroke();
      }
    });
  }
  g.restore();
}
/** small scattered cloudlets in the mid sky (painted on the sky, behind the big cumulus) */
function scatterlets(g: C2) {
  const r = rng(909);
  for (let i = 0; i < 30; i++) {
    const az = r() * 360, el = 9 + r() * 15;
    if (Math.abs(wrap180(az - SUN.az)) < 9) continue;
    cumulus(g, SKY, az, el, 1.4 + r() * 3.6, 0.7 + r() * 1.3, 500 + i, 0.25);
  }
}

// =====================================================================================================================
// 1b. CUMULUS: crisp, sculpted, layered
// =====================================================================================================================
// A cloud is a stack of masses; each mass is a bumpy cauliflower outline (a body, a ring of bumps over its top, small
// bumps on the bumps). Masses are painted back (top) to front (bottom): each lower mass's lit top cuts crisply across
// the shaded underside of the mass behind it, which is what sculpts the cloud. Each mass is lit by its own shifted
// outline (light bands that follow its bumps): a cream-gold rim, gold, peach, then soft violet-mauve shade.
const R1 = hex('#fff6d6'), R2 = hex('#ffc685'), MI = hex('#e09680'), U1 = hex('#8a6588'), U2 = hex('#5a466b');
type Mass = {x: number; y: number; R: number; bumps: [number, number, number][]};

function cumulus(g: C2, b: Band, az: number, baseEl: number, wDeg: number, hDeg: number, seed: number, haze = 0, trans = 0, shadow = 0, pastel = false) {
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
  const SHW = mix(hex('#b98090'), MI, 0.4), RIM = back > 0.3 ? hex('#ffe4a8') : R1, bk = Math.max(0, back);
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
          const shade = mix([93,80,108], [183,137,141], hv);
          const gold = mix([229,155,124], [255,229,177], sst(0.22,0.94,light));
          c = mix(shade, gold, sst(-0.42,0.4,light) * sst(0,0.32,hv));
          c = mix(c, RIM, cl(rim * 1.35));
          c = mix(c, [155,143,175], 0.23 * fr);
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
  if (back > 0.55) { k.fillStyle = `rgba(255,186,122,${0.12 * back})`; k.fillRect(0, 0, lw, lh); }   // warm glow near the sun
  // translucency: thin parts (edges, the gaps between lobes) let the sun through, warm and see-through
  if (trans > 0) {
    const tb = mk(lw, lh), tk2 = tb.getContext('2d')!; tk2.filter = `blur(${(unit * 2.2).toFixed(1)}px)`; tk2.drawImage(lc, 0, 0);
    const TB = tk2.getImageData(0, 0, lw, lh).data;
    const im = k.getImageData(0, 0, lw, lh), Q = im.data;
    for (let q = 0; q < lw * lh; q++) {
      const a0 = Q[q * 4 + 3]; if (!a0) continue;
      const th = cl((TB[q * 4 + 3] / 255 - 0.35) / 0.5), thin = 1 - th * th * (3 - 2 * th);
      const gl = Math.min(1, thin * trans * 1.2); Q[q * 4] += (255 - Q[q * 4]) * gl; Q[q * 4 + 1] += (210 - Q[q * 4 + 1]) * gl * 0.95; Q[q * 4 + 2] += (150 - Q[q * 4 + 2]) * gl * 0.8;
      Q[q * 4 + 3] = a0 * (1 - trans * (0.18 + 0.6 * thin));
    }
    k.putImageData(im, 0, 0);
  }
  // a soft atmospheric mist the base sits in (drawn behind the cloud, so it never covers the lit tops)
  k.globalCompositeOperation = 'destination-over';
  const mc = mix(skyProf(back > 0 ? SUNWARD : ANTI, baseEl + 0.5), mix(MI, U2, 0.5), 0.35);
  for (let i = 0, n = Math.round(lw / (unit * 0.9)); i < n; i++) {
    const bx = lw * (0.15 + 0.7 * r()), rx = unit * (1.2 + r() * 1.6), ry = unit * (0.25 + r() * 0.25), by = base - oy - ry * (0.6 + r() * 1.2);
    k.save(); k.translate(bx, by); k.scale(1, ry / rx);
    const eg = k.createRadialGradient(0, 0, 0, 0, 0, rx); eg.addColorStop(0, css(mc, 0.16)); eg.addColorStop(1, css(mc, 0));
    k.fillStyle = eg; k.fillRect(-rx, -rx, 2 * rx, 2 * rx); k.restore();
  }
  k.globalCompositeOperation = 'source-atop';
  const hz = cl(haze + 0.06 * Math.max(0, 6 - hDeg));
  if (hz > 0) { k.fillStyle = css(skyProf(back > 0 ? SUNWARD : ANTI, baseEl + hDeg * 0.3), hz); k.fillRect(0, 0, lw, lh); }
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

// [az, base elevation, width deg, height deg, seed]
const CLOUDS: [number, number, number, number, number, number?, number?][] = [   // [..., translucency, extra shadow]
  // West, facing the low sun: scattered backlit clouds, the sun left clear; the big right one thin and see-through
  [238, 5.5, 17, 7.5, 1, 0.35], [253, 11, 7, 3, 2, 0.4], [259, 6.5, 4.5, 2.2, 3, 0.45], [285, 8.5, 9, 4, 4, 0.4], [301, 5, 20, 9, 5, 0.7, 1], [314, 13, 8, 3.2, 6, 0.4], [226, 15, 6, 2.5, 7, 0.3],
  // North (user, 2026-12-14: two banks, not three, smaller and unlike each other) + a small loose one
  [334, 3, 21, 12, 11, 0.12], [17, 5, 12, 6.5, 13, 0.12], [52, 8, 6, 2.6, 14],
  // East, away from the sun: smaller warm-lit clouds in a deeper blue sky
  [72, 6, 9, 4, 21], [95, 4, 14, 6, 22], [118, 7, 8, 3.5, 23], [84, 14, 5, 2.2, 24], [107, 17, 4, 1.8, 25], [131, 3.5, 10, 4.5, 26],
  // South: two banks of different size and shape, one small loose cloud
  [166, 3, 23, 13, 32, 0.12], [205, 6, 11, 5.5, 34, 0.12], [144, 10, 5, 2.2, 31],
]
/** the cumulus layer (transparent), on its own cylinder so it can drift */
export function paintClouds(pastel = false) {
  const c = mk(FW, SKY.h), g = c.getContext('2d')!;
  const banks: typeof CLOUDS = pastel ? [
    [218, 7, 10, 4, 7], [224, 4, 20, 10, 5, 0.14],
    [238, 2.7, 32, 18, 11, 0.06], [253, 4, 13, 8, 2, 0.14],
    [261, 4.1, 8, 3.5, 3, 0.25], [282, 3, 18, 8, 4, 0.12],
    [299, 5, 19, 11, 5, 0.2], [314, 13, 8, 3.2, 6, 0.4],
    [332, 2.6, 27, 14, 11, 0.1], [347, 3, 11, 5, 33, 0.22],
    [17, 3.6, 17, 8, 13, 0.15], [38, 7, 8, 3, 14, 0.32],
    [62, 3, 14, 6, 21, 0.12], [81, 3.4, 31, 14, 22, 0.1],
    [100, 3.1, 14, 5, 23, 0.16], [122, 6, 12, 6, 26, 0.2],
    [144, 9, 8, 3, 31, 0.28], [166, 2.8, 30, 16, 32, 0.1],
    [182, 3, 11, 5, 34, 0.24], [202, 4, 15, 7, 2, 0.16],
  ] : [...CLOUDS];
  banks.sort((p, q) => p[3] - q[3]).forEach(([az, el, w, h, s, tr, sh]) => cumulus(g, SKY, az, el, w, h, s, 0, tr ?? 0, sh ?? 0, pastel));
  return c;
}

// =====================================================================================================================
// 2 + 3. GROUND: mountains, town rows, trees
// =====================================================================================================================
export type TreeSet = HTMLCanvasElement[][];        // [variant][light class: 0 backlit, 1 side, 2 front-lit]
const TREE_DEFS: [string, number, 'dusk' | 'duskDeep'][] = [['oak', 0, 'dusk'], ['oak', 3, 'dusk'], ['linden', 1, 'dusk'], ['spread', 2, 'dusk'], ['gold', 1, 'dusk'], ['fir', 0, 'duskDeep'], ['pine', 1, 'duskDeep'], ['poplar', 0, 'duskDeep']];
/** golden-hour trees from the tree engine (anime-trees skill), retinted; three lighting versions of each */
export let variantSeed = 0, density = 1;
export function foliageSettings(seed:number, mult:number){ variantSeed=seed; density=mult; }
export function buildTrees(pastel = false, only = -1): TreeSet {
  return TREE_DEFS.map(([id, seed, leaf], variant) => {
    if (only >= 0 && variant !== only) return [];
    const sp: Species = {...SPECIES[id], dens:(SPECIES[id].dens ?? 1)*density, leaf, accent: undefined};
    const big = buildTree(seed + variantSeed, sp), t = mk(720, 1280), tk = t.getContext('2d')!;
    tk.drawImage(big, 0, 0, 720, 1280);
    return [0, 1, 2].map((cls) => {
      const sprite = clumpShade(t, cls as 0 | 1 | 2, pastel);
      if (pastel) foliage(sprite, variant, cls);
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
  const SHV = hex(pastel ? '#354652' : '#5c4d8a'), SH = mix(hex('#263324'), hex('#3a3764'), 0.32), SH2 = mix(hex('#38472e'), hex('#4a4470'), 0.2), MID = hex('#5a6638'), LIT = hex(pastel ? '#af914e' : '#d4a652'), HI = hex('#f5d47a');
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
      c = mix([21,35,44], [103,107,62], cl(value));
      c = mix(c, [172,137,63], cl(edge*0.48 + rim*0.36));
    }
    const j = i * 4; O[j] = Math.min(255, c[0]); O[j + 1] = Math.min(255, c[1]); O[j + 2] = Math.min(255, c[2]); O[j + 3] = a;
  }
  const o = mk(W, H); o.getContext('2d')!.putImageData(out, 0, 0);
  return o;
}
const TREE_BASE = 1066, TREE_TOP = 230;            // tree canvas: trunk base row, about the crown top

function drawTree(g: C2, b: Band, trees: TreeSet, az: number, d: number, h: number, v: number, broad = false) {
  const {side, back} = lightAt(az), cls = back > 0.45 ? 0 : back < -0.45 ? 2 : 1;
  const yb = rowOf(b, elAt(0, d)), yt = rowOf(b, elAt(h, d)), s = (yb - yt) / (TREE_BASE - TREE_TOP);
  const img = trees[v % trees.length][cls], x0 = colOf(az), w = 720 * s;
  wrapAt(x0, w * (broad ? 0.65 : 0.5), (x) => {
    g.save(); g.translate(x, yb - TREE_BASE * s);
    if (broad) g.scale(1.09,1);
    if (side > 0.1) g.scale(-1, 1);
    g.drawImage(img, -337 * s, 0, w, 1280 * s); g.restore();
  });
}

const WALLS = ['#d9cfc0', '#cbc3ba', '#e2d6c2', '#bdb5b2', '#d6c4ae', '#c9c2c6', '#e0d8cc'].map(hex);
const ROOFS = ['#4a4e59', '#7c584c', '#3d4554', '#4a4e59', '#7c584c', '#3d4554', '#525a6a', '#8e5844', '#5e5560', '#74604f', '#6d6a5e', '#a0644a'].map(hex);
/** canvas roof tiles inside a roof facet: horizontal tile courses (shadow line + lit lip), weathering streaks and patches */
function tiles(g: C2, P: Path2D, x0: number, x1: number, yLo: number, yHi: number, lit: number, r: () => number, d: number, ph = 0, pastel = false) {
  const hgt = yLo - yHi; if (hgt < 10 || x1 - x0 < 14 || d > 220) return;
  const fade = d < 110 ? 1 : cl(1 - (d - 110) / 160) * 0.75 + 0.25;
  g.save(); g.clip(P);
  const n = pastel ? Math.max(4,Math.round(hgt/7)) : hgt > 30 ? 4 : 3;
  for (let i = 1; i < n; i++) {
    const y = yLo - hgt * (i - ph) / n, j = (0.85 + r() * 0.3) * fade;
    const th = Math.max(1, hgt / n * (pastel ? 0.16 : 0.28));
    g.fillStyle = `rgba(22,16,30,${(0.28 + 0.06 * (1 - lit)) * j})`; g.fillRect(x0, y, x1 - x0, th);
    g.fillStyle = `rgba(255,226,186,${(0.04 + 0.1 * lit) * j})`; g.fillRect(x0, y - 1, x1 - x0, 1);
  }
  if (pastel) roofPaint(g,x0,x1,yHi,yLo,lit,d,ph);
  for (let i = 0, m = pastel ? 5 : 0; i < m; i++) {
    const sx = x0 + r() * (x1 - x0), sw = 3 + r() * 8, sy = yHi + r() * hgt * 0.5;
    g.fillStyle = r() < 0.75 ? `rgba(30,24,36,${0.03 + r() * 0.05})` : `rgba(255,220,180,${0.03 + r() * 0.04})`;
    g.fillRect(sx, sy, sw, yLo - sy);
  }
  for (let i = 0, m = 1 + (r() * 3 | 0); i < m; i++) {                    // low-frequency dirt / moss blotches
    const bx = x0 + r() * (x1 - x0), by = yHi + r() * hgt, br = (x1 - x0) * (0.12 + r() * 0.2);
    const eg = g.createRadialGradient(bx, by, 0, bx, by, br); eg.addColorStop(0, r() < 0.5 ? 'rgba(52,58,40,0.07)' : 'rgba(36,28,34,0.07)'); eg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = eg; g.fillRect(bx - br, by - br, 2 * br, 2 * br);
  }
  if (r() < 0.5) { g.fillStyle = `rgba(40,34,30,${0.06 + r() * 0.08})`; g.fillRect(x0 + r() * (x1 - x0) * 0.7, yHi + hgt * r() * 0.6, (x1 - x0) * (0.15 + r() * 0.25), hgt * (0.2 + r() * 0.3)); }
  g.restore();
}
const WIN = hex('#3a3446'), WIN_LIT = hex('#ffe099');
/** 3-step cel ramp: shadow, half-lit, full sun (anime backgrounds: flat blocks, hard steps) */
const cel = (l: number) => l < 0.07 ? 0 : l < 0.45 ? 0.5 : 1;
// faces turned from the low sun fall into blue-violet shadow; faces toward it glow saturated orange-peach
const wallC = (c: RGB, lit: number): RGB => mix(mix(scl(c, 0.52), hex('#4e4880'), 0.3), mix(scl(c, 1.06), hex('#ffa868'), 0.36), cel(lit));
const roofC = (c: RGB, lit: number): RGB => mix(mix(scl(c, 0.72), hex('#4f4680'), 0.22), mix(scl(c, 1.1), hex('#ff9a5c'), 0.4), cel(lit));

type Ctx = {g: C2; b: Band; d: number; r: () => number; trees?: TreeSet; near: boolean; pastel: boolean; sh: [number, number, number, number][]};
/** long cast shadows from the low sun: each building or tree throws a tapering violet shadow away from the sun, laid
 *  at about roof height over what is already painted behind it (farther rows), never over itself */
function castShadows(out: C2, b: Band, d: number, list: [number, number, number, number][], pastel: boolean) {
  if (!list.length || d > 900) return;
  const m = mk(FW, b.h), k = m.getContext('2d')!, tanE = Math.tan(SUN.el * D);
  const ux = -Math.sin(SUN.az * D), uy = -Math.cos(SUN.az * D), vx = -uy, vy = ux;
  k.fillStyle = '#000';
  for (const [az, dd, w, H] of list) {
    const px = dd * Math.sin(az * D), py = dd * Math.cos(az * D), hp = Math.min(5.5, H * 0.62), L = Math.min((H - hp) / tanE, 28);
    if (L < 2) continue;
    const pts: [number, number][] = [];
    let ok = true;
    for (const [a, l] of [[-w / 2, 0], [w / 2, 0], [w * 0.32, L], [-w * 0.32, L]] as [number, number][]) {
      const X = px + vx * a + ux * l, Y = py + vy * a + uy * l, d2 = Math.hypot(X, Y);
      if (d2 < 28) { ok = false; break; }
      pts.push([colOf(az) + wrap180(Math.atan2(X, Y) / D - az) * PX, rowOf(b, elAt(hp, d2))]);
    }
    if (!ok) continue;
    wrapAt(colOf(az), L / dd / D * PX + 50, (x) => {
      const o = x - colOf(az);
      k.beginPath(); pts.forEach(([X, Y], i) => i ? k.lineTo(X + o, Y) : k.moveTo(X + o, Y)); k.closePath(); k.fill();
    });
  }
  k.globalCompositeOperation = 'source-in'; k.fillStyle = pastel ? '#282c3e' : '#3d3878'; k.fillRect(0, 0, FW, b.h);
  out.save();
  if (pastel && d < 110) out.filter = 'blur(13px)';
  out.globalCompositeOperation = 'source-atop'; out.globalAlpha = (pastel ? 0.13 : 0.3) * cl(1.15 - d / 900); out.drawImage(m, 0, 0); out.restore();
}
const pxW = (m: number, d: number) => m / d / D * PX;

/** a house: walls and a hipped or gable tiled roof seen from above, faces lit by their compass direction */
function house(c: Ctx, az: number, besideTree = false) {
  const {g, b, d, r} = c;
  const w = 7.5 + r() * 4.5, dep = 7.5 + r() * 2.5, wh = 5.2 + r() * 1.3, rh = 2.2 + r() * 1.3, hip = r() < 0.7;
  const phi = ((az + 45 + 12 + (r() - 0.5) * 14) % 90 + 90) % 90 - 45;      // how far the street grid turns it
  const nF = az - phi + 180, nS = phi > 0 ? az - phi - 90 : az - phi + 90;   // front / side face normals
  const fw = pxW(w * Math.cos(phi * D), d), sw = pxW(dep * Math.abs(Math.sin(phi * D)), d), x = colOf(az);
  const dn = d - dep / 2, yG = rowOf(b, elAt(0, dn)), yE = rowOf(b, elAt(wh, dn)), yR = rowOf(b, elAt(wh + rh, d)), yEo = rowOf(b, elAt(wh - 0.2, dn - 0.6));
  const wc = WALLS[(r() * WALLS.length) | 0], rc = ROOFS[(r() * ROOFS.length) | 0], ov = pxW(0.55, d);
  const fx0 = phi > 0 ? x - fw / 2 + sw / 2 : x - fw / 2 - sw / 2, fx1 = fx0 + fw, sx0 = phi > 0 ? fx0 - sw : fx1, sx1 = sx0 + sw;
  const ins = hip ? pxW(dep * 0.5, d) * 0.8 : -ov;
  const lF = faceLit(nF), back = lightAt(az).back;
  c.sh.push([az, d, w, wh + rh]);
  const q = rng(((az * 997) | 0) + ((d * 31) | 0));          // clutter: its own seed, so the town layout stays put
  wrapAt(x, fw + sw, (xx) => {
    const o = xx - x;
    g.fillStyle = css(wallC(wc, faceCel(nF))); g.fillRect(fx0 + o, yE, fw, yG - yE);
    if (sw > 0.5) { g.fillStyle = css(wallC(wc, faceCel(nS))); g.fillRect(sx0 + o, yE, sw, yG - yE); }
    g.fillStyle = 'rgba(40,30,50,0.35)'; g.fillRect(Math.min(fx0, sx0) + o, yE, fw + sw, Math.max(1, (yG - yE) * 0.1));   // eave shadow
    if (c.pastel && fw>24) {
      const wall = g.createLinearGradient(0,yE,0,yG);
      wall.addColorStop(0,'rgba(21,22,42,0.52)');
      wall.addColorStop(0.36,'rgba(60,47,61,0.04)');
      wall.addColorStop(1,'rgba(47,42,43,0.26)');
      const left = Math.min(fx0,sx0)+o;
      g.fillStyle=wall;
      g.fillRect(left,yE,fw+sw,yG-yE);
      const marks=rng(Math.round(az*103));
      for(let j=0;j<20;j++){
        g.fillStyle=marks()<0.5?'rgba(255,223,177,0.055)':'rgba(47,34,40,0.07)';
        g.fillRect(left+marks()*(fw+sw-3),yE,1+marks()*2,marks()*(yG-yE));
      }
      g.fillStyle='rgba(34,32,44,0.46)';
      g.fillRect(fx0+o+fw*0.94,yE,Math.max(1,fw*0.012),yG-yE);
    }
    // windows: one or two per storey on the front face
    if (fw > 26) {
      const storeys = 2, nwin = fw > 70 ? 3 : fw > 40 ? 2 : 1;
      for (let s = 0; s < storeys; s++) for (let i = 0; i < nwin; i++) {
        if (r() < 0.2) continue;
        const y0 = rowOf(b, elAt(s * 2.7 + 1.9, dn)), y1 = rowOf(b, elAt(s * 2.7 + 0.9, dn)), wx = fx0 + o + fw * (i + 0.5) / nwin, ww = Math.max(2, fw * 0.16);
        const lit = r() < (d > 150 ? 0.24 : 0.14);
        g.fillStyle = lit ? css(WIN_LIT) : css(mix(WIN, hex('#a49cbc'), 0.35 * lF)); g.fillRect(wx - ww / 2, y0, ww, y1 - y0);
        if (c.pastel && ww>6) {
          g.strokeStyle='rgba(36,34,48,0.8)'; g.lineWidth=1.4;
          g.strokeRect(wx-ww/2,y0,ww,y1-y0);
          g.fillStyle='rgba(41,36,46,0.6)'; g.fillRect(wx,y0,1.3,y1-y0);
          g.fillStyle='rgba(255,223,175,0.5)'; g.fillRect(wx-ww/2-1,y1,ww+2,1.4);
        }
        if (lit && c.near) { g.fillStyle = 'rgba(255,214,140,0.25)'; g.fillRect(wx - ww, y0 - (y1 - y0) * 0.4, ww * 2, (y1 - y0) * 1.8); }
      }
    }
    // clutter on near houses: an AC unit on the wall, now and then a glowing vending machine by the door
    if (c.near && fw > 24 && q() < 0.55) {
      const ax = fx0 + o + fw * (0.12 + q() * 0.7), aw2 = pxW(1.15, d), ay0 = rowOf(b, elAt(1.8, dn - 0.4)), ay1 = rowOf(b, elAt(0.9, dn - 0.4));
      g.fillStyle = css(wallC(hex('#dcdad4'), lF)); g.fillRect(ax, ay0, aw2, ay1 - ay0);
      g.fillStyle = 'rgba(40,36,50,0.55)'; g.beginPath(); g.arc(ax + aw2 * 0.4, (ay0 + ay1) / 2, (ay1 - ay0) * 0.3, 0, Math.PI * 2); g.fill();
    }
    if (c.near && fw > 18 && q() < 0.14) {
      const vx0 = fx0 + o + fw * (0.05 + q() * 0.75), vw = pxW(1.0, d), vy0 = rowOf(b, elAt(1.85, dn - 0.8)), vy1 = rowOf(b, elAt(0, dn - 0.8));
      g.fillStyle = 'rgba(210,235,255,0.28)'; g.fillRect(vx0 - vw * 0.8, vy0 - (vy1 - vy0) * 0.25, vw * 2.6, (vy1 - vy0) * 1.4);
      g.fillStyle = q() < 0.5 ? '#e6eef8' : '#d8443c'; g.fillRect(vx0, vy0, vw, vy1 - vy0);
      g.fillStyle = '#fff8dc'; g.fillRect(vx0 + vw * 0.12, vy0 + (vy1 - vy0) * 0.08, vw * 0.76, (vy1 - vy0) * 0.42);
    }
    // roof: front slope (trapezoid for a hip roof, full ridge for a gable) and the end facet over the side face
    const rl = faceCel(nF);
    g.fillStyle = css(roofC(rc, rl));
    const PF = new Path2D(); PF.moveTo(fx0 + o - ov, yEo); PF.lineTo(fx1 + o + ov, yEo); PF.lineTo(fx1 + o - ins, yR); PF.lineTo(fx0 + o + ins, yR); PF.closePath(); g.fill(PF);
    tiles(g, PF, fx0 + o - ov, fx1 + o + ov, yEo, yR, rl, c.pastel ? q : r, d, 0, c.pastel);
    if (sw > 0.5 || hip) {
      const sl = faceCel(nS), endX = phi > 0 ? fx0 + o + ins : fx1 + o - ins;
      g.fillStyle = css(roofC(rc, sl));
      const PE = new Path2D();
      if (phi > 0) { PE.moveTo(sx0 + o - ov, yEo); PE.lineTo(fx0 + o - ov, yEo); PE.lineTo(endX, yR); }
      else { PE.moveTo(fx1 + o + ov, yEo); PE.lineTo(sx1 + o + ov, yEo); PE.lineTo(endX, yR); }
      PE.closePath(); g.fill(PE);
      tiles(g, PE, Math.min(sx0, fx1) + o - ov, Math.max(fx0, sx1) + o + ov, yEo, yR, sl, c.pastel ? q : r, d, 0.5, c.pastel);
    }
    if (c.pastel && besideTree && fw>36 && lightAt(az).side<0) {
      // The previous tree stands to the left. Only cast onto the sun-facing slope.
      g.save(); g.clip(PF);
      const random = rng(Math.floor(az*313));
      const shade = new Path2D();
      const width = Math.min(fw*0.85,pxW(6,d));
      for (let i=0;i<115;i++) {
        const dx = random()*width;
        const dy = (random()-0.5)*(yEo-yR)*(1.7-dx/width);
        const x0 = fx0+o+dx, y0 = yEo-(yEo-yR)*0.35+dy;
        const size = (0.02+random()*0.105)*width;
        // A spray of small broken marks gives the shadow a leafy penumbra.
        for (let j=0;j<30;j++) {
          const a=random()*Math.PI*2, radius=size*Math.sqrt(random());
          const dx=radius*Math.cos(a), dy=radius*Math.sin(a)*0.62;
          const cx=x0+dx, cy=y0+dy-dx*0.4;
          const leaf=1+random()*Math.min(6,size*0.42);
          shade.moveTo(cx-leaf,cy);
          shade.lineTo(cx,cy-leaf*0.64);
          shade.lineTo(cx+leaf,cy-leaf*0.42);
          shade.lineTo(cx+leaf*0.2,cy+leaf*0.57);
          shade.closePath();
        }
      }
      g.filter='blur(1.2px)'; g.fillStyle='rgba(23,29,48,0.29)'; g.fill(shade);
      g.restore();
    }
    // tile courses and the ridge (a gold rim on the ridge when backlit)
    g.fillStyle = css(mix(scl(roofC(rc, rl), 0.45), hex('#1e1826'), 0.35)); g.fillRect(Math.min(fx0, sx0) + o - ov, yEo - 1, fw + sw + 2 * ov, Math.max(2, pxW(0.3, d)));   // dark eave gutter
    g.fillStyle = c.pastel ? 'rgba(24,23,43,0.48)' : 'rgba(30,22,40,0.3)'; g.fillRect(Math.min(fx0, sx0) + o, yEo + Math.max(1.5, pxW(0.3, d)) - 1, fw + sw, Math.max(1, pxW(0.5, d)));   // its shadow on the wall
    if (c.pastel && fw > 60) {
      g.strokeStyle = 'rgba(30,22,36,0.07)'; g.lineWidth = 1;
      for (let i = 1; i < 14; i++) { const u = i / 14; g.beginPath(); g.moveTo(fx0 + o - ov + (fw + 2 * ov) * u, yEo); g.lineTo(fx0 + o + ins + (fw - 2 * ins) * u, yR); g.stroke(); }
    }
    const rimK = Math.max(cl((back - 0.7) / 0.3), cel(rl) === 1 ? 0.75 : 0);   // warm edge only where the sun reaches
    g.strokeStyle = css(mix(mix(scl(roofC(rc, rl), 0.6), hex('#2e3448'), 0.5), hex('#ffce82'), (c.pastel ? 0.42 : 0.85) * rimK)); g.lineWidth = Math.max(1.5, Math.min(3.5, pxW(0.4, d)));
    g.beginPath(); g.moveTo(fx0 + o + ins, yR); g.lineTo(fx1 + o - ins, yR); g.stroke();
    if (c.pastel && back > 0.5 && fw>25 && Math.sin(az*47)>0) {
      const left = fx0+o+ins, len = fw-2*ins;
      const stripe = g.createLinearGradient(left, yR, left+len, yR);
      stripe.addColorStop(0,'rgba(254,198,122,0)');
      stripe.addColorStop(0.36,'rgba(255,231,171,0.92)');
      stripe.addColorStop(1,'rgba(254,198,122,0)');
      g.fillStyle=stripe; g.fillRect(left,yR-1,len,2.5);
    }
    if (cel(rl) === 1 || back > 0.7) {                                    // a bright stroke on the edges facing the sun
      const sd = lightAt(az).side; g.strokeStyle = `rgba(255,${back > 0.7 ? 214 : 196},${back > 0.7 ? 150 : 130},${c.pastel ? 0.38 : 0.75})`; g.lineWidth = Math.max(1, Math.min(2.2, pxW(0.22, d)));
      g.beginPath(); g.moveTo(fx0 + o - ov, yEo); g.lineTo(fx1 + o + ov, yEo);
      if (hip) { if (sd < 0) { g.moveTo(fx0 + o - ov, yEo); g.lineTo(fx0 + o + ins, yR); } else { g.moveTo(fx1 + o + ov, yEo); g.lineTo(fx1 + o - ins, yR); } }
      g.stroke();
    }
  });
}

/** a mid-rise apartment block: balconies and windows, flat roof (seen from above when lower than the eye), water tank */
function apartment(c: Ctx, az: number, tall: number) {
  const {g, b, d, r} = c;
  const w = 16 + r() * 22, dep = 10 + r() * 3, h = tall, tank = r() < 0.55;
  const phi = ((az + 45 + 12 + (r() - 0.5) * 10) % 90 + 90) % 90 - 45;
  const nF = az - phi + 180, nS = phi > 0 ? az - phi - 90 : az - phi + 90;
  const fw = pxW(w * Math.cos(phi * D), d), sw = pxW(dep * Math.abs(Math.sin(phi * D)), d), x = colOf(az);
  const dn = d - dep / 2, yG = rowOf(b, elAt(0, dn)), yT = rowOf(b, elAt(h, dn)), yTf = rowOf(b, elAt(h, d + dep / 2));
  const wc = mix(WALLS[(r() * WALLS.length) | 0], hex(['#c9a99a', '#b9b4bc', '#d8c8a8', '#a9a4a8'][(r() * 4) | 0]), 0.35), lF = faceLit(nF), back = lightAt(az).back;
  const fx0 = phi > 0 ? x - fw / 2 + sw / 2 : x - fw / 2 - sw / 2, sx0 = phi > 0 ? fx0 - sw : fx0 + fw;
  c.sh.push([az, d, w, h]);
  const q = rng(((az * 991) | 0) + ((d * 37) | 0));
  wrapAt(x, fw + sw, (xx) => {
    const o = xx - x;
    if (h < EYE) { g.fillStyle = css(mix(hex('#6e6874'), hex('#c8a48c'), 0.28 + 0.3 * Math.max(0, back))); g.fillRect(Math.min(fx0, sx0) + o, yTf, fw + sw, yT - yTf); }
    g.fillStyle = css(wallC(wc, faceCel(nF))); g.fillRect(fx0 + o, yT, fw, yG - yT);
    if (sw > 0.5) { g.fillStyle = css(wallC(wc, faceCel(nS))); g.fillRect(sx0 + o, yT, sw, yG - yT); }
    if (c.pastel && sw>8) {
      const shade = g.createLinearGradient(sx0+o,yT,sx0+o+sw,yT);
      shade.addColorStop(0,'rgba(43,35,48,0.26)');
      shade.addColorStop(1,'rgba(230,180,145,0.08)');
      g.fillStyle=shade; g.fillRect(sx0+o,yT,sw,yG-yT);
      g.fillStyle='rgba(37,33,44,0.4)';
      g.fillRect(sx0+o+sw*0.78,yT,1.4,yG-yT);
    }
    // storeys: a pale balcony slab, then a dark window band with bays
    const n = Math.round(h / 2.9);
    for (let s = 0; s < n; s++) {
      const ys = rowOf(b, elAt(s * 2.9 + 2.9, dn)), ym = rowOf(b, elAt(s * 2.9 + 1.0, dn)), yw = rowOf(b, elAt(s * 2.9 + 2.3, dn));
      if (ym - yw < 0.8) continue;
      g.fillStyle = css(mix(wallC(wc, lF), hex('#2e2838'), 0.55)); g.fillRect(fx0 + o, yw, fw, ym - yw);
      const bays = Math.max(1, Math.round(w / 3.4));
      for (let i = 0; i < bays; i++) {
        const bx = fx0 + o + fw * (i + 0.5) / bays, bw = fw / bays * 0.62;
        const lit = r() < 0.22;
        g.fillStyle = lit ? css(WIN_LIT) : css(mix(WIN, hex('#a49cbc'), 0.4 * lF));
        g.fillRect(bx - bw / 2, yw + (ym - yw) * 0.12, bw, (ym - yw) * 0.8);
      }
      g.fillStyle = css(mix(wallC(wc, lF), hex('#ffffff'), 0.18)); g.fillRect(fx0 + o, ys, fw, Math.max(1, (rowOf(b, elAt(s * 2.9 + 2.6, dn)) - ys)));
      if (c.pastel && fw > 24) {
        const left=fx0+o, bay=fw/bays, rise=ym-yw;
        g.fillStyle='rgba(34,29,46,0.43)';
        g.fillRect(left,ys+1,fw,Math.max(1,rise*0.53));
        if (sw>9) g.fillRect(sx0+o+sw*0.25,yw,sw*0.28,rise*0.87);
        for (let j=0;j<bays;j++) {
          const bx=left+j*bay;
          g.fillStyle='rgba(235,207,175,0.48)';
          g.fillRect(bx,ys,Math.max(1,bay*0.1),ym-ys);
          g.fillStyle='rgba(32,31,43,0.54)';
          g.fillRect(bx+bay*0.51,yw,0.9,rise);
          if (Math.sin(az+j*17+s*27)>0.76) {
            g.fillStyle='rgba(255,193,127,0.52)';
            g.fillRect(bx+bay*0.24,yw,bay*0.24,rise);
          }
          if (bay>8) {
            for (let bar=0;bar<4;bar++) g.fillRect(bx+bay*bar/4,ym-rise*0.26,0.7,rise*0.54);
          }
        }
        g.fillStyle='rgba(60,48,53,0.61)'; g.fillRect(left,ym-rise*0.26,fw,0.85);
      }
      if (d < 480 && fw > 30) for (let li = 0, nl = q() < 0.35 ? 2 + (q() * 4 | 0) : 0; li < nl; li++) {   // laundry hung over the balcony rail
        const lx = fx0 + o + fw * q(), lw2 = Math.max(1.5, pxW(0.7, d)), lh2 = Math.max(1.5, (ym - ys) * (0.35 + q() * 0.3));
        g.fillStyle = css(wallC(hex(['#f4f2ee', '#8fb0d8', '#e8a0a0', '#f2e2a0', '#a8c8a0'][(q() * 5) | 0]), lF)); g.fillRect(lx, ys + 1, lw2, lh2);
      }
    }
    if (back > 0.7) { g.fillStyle = `rgba(255,206,130,${0.5 * cl((back - 0.7) / 0.3)})`; g.fillRect(fx0 + o, yT - 1, fw + (phi > 0 ? 0 : sw), Math.max(1, pxW(0.3, d))); }
    // a water tank on legs
    if (tank && fw > 8) {
      const tx = fx0 + o + fw * (0.25 + 0.5 * r()), tw = pxW(3, d), ylb = rowOf(b, elAt(h, d)), ylt = rowOf(b, elAt(h + 2.6, d)), ytt = rowOf(b, elAt(h + 5.2, d));
      g.strokeStyle = css(mix(hex('#5d5662'), hex('#c8a890'), 0.4 * lF)); g.lineWidth = Math.max(1, pxW(0.2, d));
      g.beginPath(); g.moveTo(tx - tw * 0.4, ylb); g.lineTo(tx - tw * 0.4, ylt); g.moveTo(tx + tw * 0.4, ylb); g.lineTo(tx + tw * 0.4, ylt); g.stroke();
      g.fillStyle = css(wallC(hex('#d8d4d0'), lF)); g.fillRect(tx - tw / 2, ytt, tw, ylt - ytt);
      g.beginPath(); g.ellipse(tx, ytt, tw / 2, Math.max(1, tw * 0.18), 0, 0, Math.PI * 2); g.fill();
    }
  });
}

/** the red-and-white radio tower: a tapering lattice with bands, a platform, a red light */
function radioTower(g: C2, b: Band, az: number, d: number, h: number, haze: number) {
  const x = colOf(az), yb = rowOf(b, elAt(0, d)), yt = rowOf(b, elAt(h, d)), wb = pxW(14, d), wt = pxW(2.4, d);
  const H = yb - yt, red = mix(hex('#c8423a'), hazeCol(az), haze), white = mix(hex('#f0e6e0'), hazeCol(az), haze);
  const at = (t: number) => [x - (wb + (wt - wb) * t) / 2, x + (wb + (wt - wb) * t) / 2, yb - H * t] as const;
  g.lineWidth = 1.3;
  for (let i = 0; i < 7; i++) {
    const t0 = i / 7, t1 = (i + 1) / 7, [a0, b0, y0] = at(t0), [a1, b1, y1] = at(t1);
    g.strokeStyle = css(i % 2 ? white : red);
    g.beginPath(); g.moveTo(a0, y0); g.lineTo(a1, y1); g.moveTo(b0, y0); g.lineTo(b1, y1); g.moveTo(a0, y0); g.lineTo(b1, y1); g.moveTo(b0, y0); g.lineTo(a1, y1); g.moveTo(a1, y1); g.lineTo(b1, y1); g.stroke();
  }
  const [pa, pb, py] = at(0.62); g.fillStyle = css(white); g.fillRect(pa - 2, py - 2, pb - pa + 4, 3);
  g.fillStyle = css(red); g.fillRect(x - 1, yt - 8, 2, 8);
  g.fillStyle = 'rgba(255,80,60,0.9)'; g.beginPath(); g.arc(x, yt - 8, 1.8, 0, Math.PI * 2); g.fill();
}

/** a concrete utility pole painted like a watercolour wash (user, 2026-12-14: not a stick): it tapers and leans a
 *  hair, is lit warm on its sun side and violet on the other, pools darker at its edges, and carries a cross-arm with
 *  cream insulators, a band of steps and, on some poles, a pole-top transformer can, all as soft dabs, not geometry */
function paintPole(g: C2, x: number, yt: number, yb: number, pw: number, az: number, col: RGB, r: () => number, tf: boolean, light = 1) {
  const {side, back} = lightAt(az), H = yb - yt, lean = (r() - 0.5) * pw * 0.5, sgn = side > 0 ? 1 : -1;
  const LIT = mix(col, hex('#e8a070'), 0.38 * light * (1 - Math.max(0, back) * 0.5)), SHD = mix(col, hex('#2c2440'), 0.35);
  const edge = (t: number, s2: number) => x + lean * (1 - t) + s2 * pw * (0.42 + 0.16 * t);
  g.save();
  const gr = g.createLinearGradient(x - pw * 0.7, 0, x + pw * 0.7, 0);
  gr.addColorStop(0, css(sgn < 0 ? LIT : SHD)); gr.addColorStop(0.45, css(mix(LIT, SHD, 0.5))); gr.addColorStop(1, css(sgn < 0 ? SHD : LIT));
  g.fillStyle = gr;
  g.beginPath(); g.moveTo(edge(0, -1), yt);
  for (let k = 1; k <= 8; k++) { const t = k / 8; g.lineTo(edge(t, -1) + (r() - 0.5) * pw * 0.06, yt + H * t); }
  for (let k = 8; k >= 0; k--) { const t = k / 8; g.lineTo(edge(t, 1) + (r() - 0.5) * pw * 0.06, yt + H * t); }
  g.closePath(); g.fill();
  // pooled pigment down the shaded edge and a few soft wash blotches
  g.globalAlpha = 0.35; g.strokeStyle = css(scl(SHD, 0.75)); g.lineWidth = Math.max(0.6, pw * 0.18);
  g.beginPath(); g.moveTo(edge(0, -sgn) + sgn * pw * 0.05, yt); g.lineTo(edge(1, -sgn) + sgn * pw * 0.05, yb); g.stroke();
  for (let k = 0; k < 5; k++) { const t = r(); g.fillStyle = css(r() < 0.5 ? scl(col, 0.85) : mix(col, hex('#b89080'), 0.4)); g.fillRect(x + lean * (1 - t) - pw * 0.4, yt + H * t, pw * 0.8, H * (0.03 + r() * 0.05)); }
  g.globalAlpha = 1;
  // a warm rim on the sun side when it is behind the pole
  if (back > 0.4) { g.strokeStyle = `rgba(255,214,150,${0.7 * back})`; g.lineWidth = Math.max(0.7, pw * 0.14); g.beginPath(); g.moveTo(edge(0, -sgn), yt); g.lineTo(edge(1, -sgn), yb); g.stroke(); }
  // cross-arm with insulators
  const ya = yt + H * 0.05, aw = pw * 2.6, xa = x + lean * 0.95;
  g.strokeStyle = css(mix(SHD, col, 0.4)); g.lineWidth = Math.max(1, pw * 0.32); g.beginPath(); g.moveTo(xa - aw, ya + pw * 0.08); g.lineTo(xa + aw, ya - pw * 0.08); g.stroke();
  g.strokeStyle = css(mix(SHD, col, 0.4)); g.lineWidth = Math.max(0.6, pw * 0.12); g.beginPath(); g.moveTo(xa - aw * 0.7, ya); g.lineTo(xa, ya + pw * 1.1); g.lineTo(xa + aw * 0.7, ya); g.stroke();
  for (const f of [-0.85, -0.35, 0.35, 0.85]) { g.fillStyle = css(mix(hex('#e6d8c8'), col, 0.35)); g.beginPath(); g.ellipse(xa + aw * f, ya - pw * 0.28, Math.max(0.6, pw * 0.14), Math.max(0.8, pw * 0.24), 0, 0, Math.PI * 2); g.fill(); }
  // a band of step bolts
  g.fillStyle = css(scl(SHD, 0.8));
  for (let k = 0; k < 6; k++) { const t = 0.3 + k * 0.07, xx = x + lean * (1 - t) + (k % 2 ? 1 : -1) * pw * 0.55; g.fillRect(xx - pw * 0.12, yt + H * t, pw * 0.24, Math.max(0.6, pw * 0.07)); }
  if (tf) {   // the transformer: a soft grey-violet can hung on the pole's side, lit on its sun side, a darker cap
    const tw = pw * 1.7, th = pw * 2.4, tx = x + lean * 0.85 + sgn * -1 * 0 + (r() < 0.5 ? -1 : 1) * pw * 1.1, ty = yt + H * 0.16;
    const tg = g.createLinearGradient(tx - tw / 2, 0, tx + tw / 2, 0), TC = mix(hex('#8a8698'), col, 0.3);
    tg.addColorStop(0, css(sgn < 0 ? mix(TC, LIT, 0.45) : scl(TC, 0.7))); tg.addColorStop(1, css(sgn < 0 ? scl(TC, 0.7) : mix(TC, LIT, 0.45)));
    g.fillStyle = tg; g.beginPath(); g.ellipse(tx, ty, tw / 2, tw * 0.16, 0, Math.PI, 0); g.lineTo(tx + tw / 2, ty + th); g.ellipse(tx, ty + th, tw / 2, tw * 0.16, 0, 0, Math.PI); g.closePath(); g.fill();
    g.fillStyle = css(scl(TC, 0.62)); g.fillRect(tx - tw * 0.55, ty - tw * 0.2, tw * 1.1, Math.max(0.8, th * 0.1));
    g.globalAlpha = 0.35; g.fillStyle = css(scl(TC, 0.6)); g.fillRect(tx - tw / 2, ty + th * 0.55, tw, th * 0.45); g.globalAlpha = 1;
    g.strokeStyle = css(mix(hex('#e6d8c8'), col, 0.35)); g.lineWidth = Math.max(0.5, pw * 0.08);
    for (const f of [-0.25, 0.25]) { g.beginPath(); g.moveTo(tx + tw * f, ty - tw * 0.15); g.lineTo(tx + tw * f, ty - tw * 0.45); g.stroke(); }
  }
  g.restore();
}

/** utility poles and sagging wires along part of a near row */
function poles(c: Ctx) {
  const {g, b, d, r} = c, on = pnoise(4000 + (d | 0), 3, 2);
  let prev: [number, number] | null = null;
  const step = 32 / d / D;
  for (let az = r() * step; az < 360; az += step * (0.9 + r() * 0.2)) {
    if (on(az) < 0.05) { prev = null; continue; }
    const x = colOf(az), yb = rowOf(b, elAt(0, d)), yt = rowOf(b, elAt(9.8, d)), ya = rowOf(b, elAt(9.6, d)), pw = Math.max(3, pxW(0.42, d));
    const col = mix(hex('#3a3340'), hazeCol(az), cl(d / 1100) + 0.1 * faceLit(az + 180));
    const aw = pxW(0.85, d);
    paintPole(g, x, yt, yb, pw, az, col, r, r() < 0.35, 0.6);
    if (prev) {
      const bkw = lightAt(az).back, lw0 = Math.max(0.8, Math.min(2.4, pxW(0.045, d)));
      for (const k of r() < 0.5 ? [-0.8, 0.8] : [-0.8, 0.1]) {
        const x0 = prev[0] + k * aw, x1 = x + k * aw, sag = Math.abs(x1 - x0) * (0.1 + r() * 0.1), ym = (prev[1] + ya) / 2 + sag;
        g.strokeStyle = css(mix(scl(col, 0.55), hex('#2a2232'), 0.5), 0.6 + 0.35 * cl(1 - d / 160)); g.lineWidth = lw0;
        g.beginPath(); g.moveTo(x0, prev[1]); g.quadraticCurveTo((x0 + x1) / 2, ym, x1, ya); g.stroke();
        if (bkw > 0.55) { g.strokeStyle = `rgba(255,222,165,${(c.pastel ? 0.25 : 0.85) * bkw})`; g.lineWidth = Math.max(1, lw0 * 0.6); g.beginPath(); g.moveTo(x0, prev[1] - lw0 * 0.4); g.quadraticCurveTo((x0 + x1) / 2, ym - lw0 * 0.4, x1, ya - lw0 * 0.4); g.stroke(); }
      }
    }
    prev = [x, ya];
  }
}

/** one row of the town at distance d, right round the turn, with its own aerial haze */
function townRow(out: C2, b: Band, d: number, seed: number, trees: TreeSet | undefined, near: boolean, pastel = false) {
  const r = rng(seed), apt = pnoise(seed + 1, 3, 3), wood = pnoise(seed + 2, 4, 3), street = pnoise(seed + 3, 9, 2);
  const yTop = Math.max(0, rowOf(b, elAt(46, d - 8))), yBot = Math.min(b.h, rowOf(b, elAt(0, d + 4)) + 2);
  if (yBot <= yTop) return;
  const t = mk(FW, yBot - yTop + 2), g = t.getContext('2d')!;
  g.translate(0, -yTop);
  const c: Ctx = {g, b, d, r, trees, near, pastel, sh: []};
  // ground strip behind the row: gardens and lanes
  const y0 = rowOf(b, elAt(0, d * 1.12)), y1 = rowOf(b, elAt(0, d * 0.94));
  g.fillStyle = azGrad(g, (az) => mix(hex('#4c4a40'), hex('#8a7468'), 0.35 * faceLit(az + 180)), 1); g.fillRect(0, y0, FW, y1 - y0);
  let previousTree = false;
  let az = r() * 2;
  while (az < 360) {
    const s = street(az), a = apt(az), wd = wood(az);
    const aptP = (0.03 + 0.33 * cl(a)) * cl((d - 90) / 220);
    const kind = s > 0.62 ? 'gap' : (trees && r() < (pastel ? 0.095 : 0.04) + 0.6 * cl(wd * 1.3)) ? 'tree' : r() < aptP ? 'apt' : 'house';
    let wm: number;
    if (kind === 'gap') wm = 7 + r() * 6;
    else if (kind === 'tree') {
      const n = 1 + (r() * 3 | 0); wm = 0;
      for (let i = 0; i < n; i++) { const h = (near ? 7 : 6) + r() * (near ? 8 : 6); drawTree(g, b, trees!, az + (wm + h * 0.35) / d / D, d + (r() - 0.5) * 3, h, (r() * 100) | 0); c.sh.push([az + (wm + h * 0.35) / d / D, d, h * 0.55, h]); wm += h * (0.45 + r() * 0.3); }
      wm += 2;
    } else if (kind === 'apt') {
      wm = 14 + r() * (d < 300 ? 12 : 22);
      // near blocks stay under the horizon (the view stays open); taller ones further away
      const tall = Math.min(EYE - 3 + (pastel ? 8 * cl(a*2) : 0) + Math.max(0, (d - 150) / 25), 40, 8 + r() * 9 + 16 * cl(a) * r());
      apartment(c, az + wm / 2 / d / D, tall);
    } else { wm = 9 + r() * 4; house(c, az + wm / 2 / d / D, previousTree); }
    previousTree = kind === 'tree';
    az += (wm + 0.5 + r() * 2) / d / D;
  }
  if (near && d < 140 && (!pastel || seed%3!==0)) poles(c);

  // aerial perspective toward the haze colour, more with distance
  const hz = 1 - Math.exp(-d / (pastel ? 740 : 1100));
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop';
  g.fillStyle = azGrad(g, (a2) => mix(hazeCol(a2), hex('#7e6c8c'), 0.5 * sunw(a2)), hz); g.fillRect(0, 0, FW, t.height);
  castShadows(out, b, d, c.sh, pastel);
  out.drawImage(t, 0, yTop);
}

/** the sun's glare over the ground in the west: a soft gold screen wash */
function glare(g: C2, b: Band, a: number) {
  const sx = colOf(SUN.az), sy = rowOf(b, 0);
  g.save(); g.globalCompositeOperation = 'source-atop'; g.translate(sx, sy); g.scale(1, 0.32);   // only over the ground, never the sky
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, 55 * PX);
  gr.addColorStop(0, `rgba(255,214,150,${a})`); gr.addColorStop(0.35, `rgba(255,196,130,${a * 0.4})`); gr.addColorStop(1, 'rgba(255,190,130,0)');
  g.fillStyle = gr; g.fillRect(-55 * PX, -55 * PX, 110 * PX, 110 * PX); g.restore();
}

/** golden-peach backlight haze (#FFCC88) under the low sun: strongest at the horizon, fading upward, downward and outward */
function sunHaze(g: C2, b: Band, a: number) {
  const sx = colOf(SUN.az), sy = rowOf(b, 1.4), rx = 34 * PX, ry = 8.5 * PX;
  wrapAt(sx, rx, (x) => {
    g.save(); g.globalCompositeOperation = 'source-atop'; g.translate(x, sy); g.scale(1, ry / rx);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx);
    gr.addColorStop(0, `rgba(255,214,150,${a})`); gr.addColorStop(0.18, `rgba(255,204,136,${a * 0.78})`);
    gr.addColorStop(0.5, `rgba(255,204,136,${a * 0.3})`); gr.addColorStop(1, 'rgba(255,204,136,0)');
    g.fillStyle = gr; g.fillRect(-rx, -rx, 2 * rx, 2 * rx); g.restore();
  });
}

/** far ground: mountain ridges fading into the haze, then the far town (3.5 km .. 260 m) */
export function paintFar(trees: TreeSet, pastel = false) {
  const b = FAR, c = mk(FW, b.h), g = c.getContext('2d')!;
  const mist = (k: C2, yTop: number, yBot: number, aTop: number, aBot: number) => {
    const m = mk(FW, b.h), mk2 = m.getContext('2d')!;
    mk2.fillStyle = azGrad(mk2, (az) => mix(hazeCol(az), hex('#fff0c8'), 0.25 * sunw(az)), 1); mk2.fillRect(0, 0, FW, b.h);
    const vg = mk2.createLinearGradient(0, yTop, 0, yBot); vg.addColorStop(0, `rgba(0,0,0,${aTop})`); vg.addColorStop(1, `rgba(0,0,0,${aBot})`);
    mk2.globalCompositeOperation = 'destination-in'; mk2.fillStyle = vg; mk2.fillRect(0, 0, FW, b.h);
    mk2.fillRect(0, yBot, FW, b.h); // full below
    k.globalCompositeOperation = 'source-atop'; k.drawImage(m, 0, 0); k.globalCompositeOperation = 'source-over';
  };
  // [seed, base el, amplitude, frequency, shadow, sunlit, mist at the ridge top, forest?]
  const LAYERS: [number, number, number, number, string, string, number, boolean][] = [
    [41, 1.0, 6.0, 3, '#a88ba0', '#d8b2a6', 0.18, false],
    [42, 0.5, 4.8, 4, '#86708a', '#c49a92', 0.08, false],
    [43, 0.1, 3.6, 5, '#6a5674', '#b88f8c', 0.03, false],
  ];
  for (const [seed, base, amp, f, sh, li, mst, forest] of LAYERS) {
    const n = pnoise(seed, pastel ? f * 5 : f, 7), am = pnoise(seed + 100, 2, 2), fine = pnoise(seed + 200, 140, 2);
    const ridge = (az: number) => {
      const dz = Math.abs(wrap180(az - SUN.az));
      let h = base + amp * Math.pow(0.5 + 0.5 * n(az), 1.5) * (0.35 + 0.65 * (0.5 + 0.5 * am(az)));
      if (forest) { const k2 = cl(am(az) * 1.5 + 0.2); h = base + amp * k2 * Math.pow(0.5 + 0.5 * n(az), 2.2) + 0.05 * fine(az) * k2; }
      return (pastel ? h * 0.84 + 0.75 : h) * (1 - 0.6 * Math.exp(-((dz / 14) ** 2)));       // lower round the sun, so it sits clear
    };
    const t = mk(FW, b.h), k = t.getContext('2d')!;
    const S = hex(sh), L = hex(li);
    let top = b.h;
    for (let x = 0; x < FW; x++) {
      const az = (x + 0.5) / PX, h = ridge(az);
      if (h <= base - 0.2 + (forest ? 0.05 : 0)) continue;
      const slope = (ridge(az + 1.2) - ridge(az - 1.2)) / 2.4, {side, back} = lightAt(az);
      const lit = cl(0.35 * (1 - back) + 1.4 * Math.max(0, -slope * side));
      const y = rowOf(b, h); top = Math.min(top, y);
      k.fillStyle = css(mix(S, L, pastel ? lit*0.28 : lit)); k.fillRect(x, y, 1, b.h - y);
      if (back > 0.35) { k.fillStyle = `rgba(255,214,156,${0.55 * back})`; k.fillRect(x, y, 1, 1.5); }   // backlit ridge rim
    }
    if (pastel) {
      // Broken planes follow the fall line rather than vertical stripes.
      k.globalCompositeOperation = 'source-atop';
      const rand = rng(seed*103);
      for (let x=0;x<FW;x+=2+rand()*9) {
        const az=x/PX, y=rowOf(b,ridge(az)), slope=ridge(az+1)-ridge(az-1);
        const dx=(slope>0?-1:1)*(10+rand()*90), dy=20+rand()*70;
        k.fillStyle=css(dx*lightAt(az).side>0 ? L : S,0.09+rand()*0.16);
        k.beginPath(); k.moveTo(x,y); k.lineTo(x+dx,y+dy);
        k.lineTo(x+dx*0.35+rand()*15,y+dy*0.64); k.closePath(); k.fill();
      }
      k.globalCompositeOperation='source-over';
    }
    mist(k, top, rowOf(b, -0.2), pastel && seed === 41 ? 0.39 : mst, 0.66);
    g.drawImage(t, 0, 0);
  }
  for (let d = 3600, i = 0; d >= 260; d *= 0.84, i++) {
    const tower = d < 2000 && d >= 2000 * 0.84;
    townRow(g, b, d, 6000 + i, d < 900 ? trees : undefined, false, pastel);
    if (tower) radioTower(g, b, 252, 1900, 135, 0.3);
  }
  glare(g, b, 0.14);
  sunHaze(g, b, pastel ? 0.46 : 0.24);
  return c;
}

/** foreground framing: a tall concrete pole line close to the building in each direction, its heavy wires sweeping
 *  across the lower frame (anime framing), with a thin sun glint on the wires facing into the sun */
function foregroundWires(g: C2, b: Band, pastel: boolean) {
  const SPANS: [number, number, number][] = [[292, 24, 1], [205, 21, 2], [124, 26, 3], [28, 22, 4]];   // [closest-approach direction, distance m, seed]
  for (const [az0, r0, sd] of SPANS) {
    const layout = rng(9100 + sd), ux = Math.sin(az0 * D), uy = Math.cos(az0 * D), tx = uy, ty = -ux, H = 16.4;
    const P = [-40 - layout() * 8, -2 + (layout() - 0.5) * 14, 36 + layout() * 10];
    const proj = (off: number, t: number, h: number): [number, number, number] => {
      const X = ux * (r0 + off) + tx * t, Y = uy * (r0 + off) + ty * t, d = Math.hypot(X, Y), az = Math.atan2(X, Y) / D;
      return [colOf(az0) + wrap180(az - az0) * PX, rowOf(b, elAt(h, d)), d];
    };
    const half = 70 * PX;
    wrapAt(colOf(az0), half, (cx) => {
      // The wrapped copy needs exactly the same pole fittings and wire sag.
      const r = pastel ? rng(9100 + sd) : layout;
      if (pastel) { r(); r(); r(); }
      const o = cx - colOf(az0);
      for (const t of P) {                                                       // the poles and their cross-arms
        const [x, yt, d] = proj(0, t, H + 0.5), [, yb] = proj(0, t, 0), pw = pxW(0.46, d), [xa0, ya] = proj(-1.0, t, H - 0.3), [xa1] = proj(1.0, t, H - 0.3);
        void xa0; void xa1; void ya;
        paintPole(g, x + o, yt, yb, pw, az0, hex('#4a4050'), r, r() < 0.5, 1);
      }
      for (let i = 0; i < P.length - 1; i++) for (const [off, h0] of [[-0.85, H - 0.3], [0.85, H - 0.3], [0.2, H - 1.6]] as [number, number][]) {
        if (h0 < H - 1 && r() < 0.5) continue;
        const sag = 0.9 + r() * 1.1, pts: [number, number, number][] = [];
        for (let k = 0; k <= 40; k++) { const s2 = k / 40, t = P[i] + (P[i + 1] - P[i]) * s2; pts.push(proj(off, t, h0 - sag * 4 * s2 * (1 - s2))); }
        for (let k = 0; k < pts.length - 1; k++) {
          const [x0, y0, d0] = pts[k], [x1, y1] = pts[k + 1], w = Math.max(2, Math.min(6, pxW(0.075, d0)));
          g.strokeStyle = 'rgba(36,28,42,0.95)'; g.lineWidth = w; g.beginPath(); g.moveTo(x0 + o, y0); g.lineTo(x1 + o, y1); g.stroke();
          const bk2 = lightAt(az0 + (x0 - colOf(az0)) / PX).back;
          if (bk2 > 0.5) { g.strokeStyle = `rgba(255,224,170,${0.9 * bk2})`; g.lineWidth = Math.max(1.2, w * 0.45); g.beginPath(); g.moveTo(x0 + o, y0 - w * 0.35); g.lineTo(x1 + o, y1 - w * 0.35); g.stroke(); }
        }
      }
    });
  }
}

/** near ground: the near town (260 m .. 32 m), poles and trees, over a dark clutter base so nothing is empty */
export function paintNear(trees: TreeSet, pastel = false) {
  const b = NEAR, c = mk(FW, b.h), g = c.getContext('2d')!;
  const y0 = rowOf(b, elAt(0, 270));
  const vg = g.createLinearGradient(0, y0, 0, b.h); vg.addColorStop(0, '#6e5e66'); vg.addColorStop(0.4, '#3e3a38'); vg.addColorStop(1, '#262420');
  g.fillStyle = vg; g.fillRect(0, y0, FW, b.h - y0);
  for (let d = 250, i = 0; d >= 30; d *= 0.9, i++) townRow(g, b, d, 7000 + i, trees, true, pastel);
  if (pastel) {
    // Broad crowns break the repeating roof rows, leaving windows down the streets.
    const random = rng(907);
    for (const az of [22,53,114,147,198,222,243,287,322,345]) {
      for (let i=0;i<4;i++) {
        const a = az + (random()-0.5)*14;
        drawTree(g,b,trees,a,50-5*i,8.2+random()*5.2,i%4,true);
      }
    }
  }
  if (pastel) {
    // Thin amber light across the western roofs, strongest below the sun.
    const sx=colOf(SUN.az), sy=rowOf(b,-5);
    const light=g.createRadialGradient(sx,sy,0,sx,sy,18*PX);
    light.addColorStop(0,'rgba(255,182,97,0.28)');
    light.addColorStop(1,'rgba(255,160,102,0)');
    g.save(); g.globalCompositeOperation='source-atop';
    g.fillStyle=light; g.fillRect(sx-18*PX,0,36*PX,b.h); g.restore();
  }
  glare(g, b, 0.1);
  sunHaze(g, b, pastel ? 0.39 : 0.16);
  g.globalAlpha = pastel ? 0.65 : 1;
  foregroundWires(g, b, pastel);
  return c;
}
