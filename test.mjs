import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const text = path => readFileSync(path, 'utf8');
const viewer = text('viewer.html');
assert(!viewer.includes('<!--app-->'));
assert(!/<script[^>]*\bsrc\s*=/i.test(viewer));
for (const [id, path] of Object.entries({
  alpine:'alpine.json', scene02:'blueprints/scene02.json', scene03:'blueprints/scene03.json'
})) {
  const data = JSON.parse(text(path));
  assert.equal(data.id ?? 'alpine', id);
  assert(data.camera.aspect > 0 && data.camera.verticalFov > 0);
  assert(viewer.includes('value="' + id + '"'));
  assert(viewer.includes(data.palette.skyZenith));
  if (id !== 'alpine') assert(data.bloom.strength > 0);
}
for (const id of ['tree','west','entrance','east','south','town-west','town-north','town-east','town-south']) {
  assert(viewer.includes('value="' + id + '"'));
}
for (const doc of ['README.md','SKILL.md','references/LOOK.md','references/CLASSIC.md','references/PHOTO.md','references/URBAN.md','references/PROFILES.md','references/CROWD.md','references/CLOSEUP.md','references/SCENERY.md','references/CRITIC.md','references/RURAL.md','references/LAYERS.md','references/PAINTED.md','CHANGELOG.md']) {
  for (const [, link] of text(doc).matchAll(/\]\(([^)]+)\)/g)) {
    if (/^(https?:|#)/.test(link)) continue;
    assert(existsSync(new URL(link, new URL(doc, import.meta.url))), doc + ' missing ' + link);
  }
}
for (const id of ['valley','valley-autumn','lake']) {
  const data = JSON.parse(text('blueprints/' + id + '.json'));
  assert.equal(data.id, id);
  assert(viewer.includes('value="' + id + '"'));
  assert(data.layers.plants.some(p => p.d < 4.5), id + ' needs a foreground plant');
  assert(data.layers.plants.some(p => p.d >= 4.5), id + ' needs a midground plant');
  assert(data.layers.hillDistance[0] >= data.layers.hillDistance[1]);
}
const photo = text('photo.html');
assert(!photo.includes('<!--app-->') && !/<script[^>]*\bsrc\s*=/i.test(photo));
for (const id of ['shibuya','town']) {
  const s = JSON.parse(text('scenes/' + id + '.json')), ids = new Set([...s.buildings, ...(s.cylinders ?? [])].map(b => b.id));
  assert.equal(s.kind, 'photo');
  for (const k of ['foreground','midground','background','camera','moving']) assert(s.plan[k], id + ' plan needs ' + k);
  for (const b of s.buildings) assert(b.front.every(p => p[1] > s.photo.horizon), b.id + ' must stand below the horizon');
  for (const q of s.signs) assert(q.plane || ids.has(q.on), 'Sign on unknown building ' + q.on);
  for (const t of s.trees) assert(t.crown.length && t.trunk.length > 1 && t.leaf.tones.length === 5);
}
// living scenes must never fall back to a stock tree
for (const f of ['engine/Layers.ts','engine/photo/tree.ts','engine/photo/grow.ts']) assert(!/from '[^']*species'|\bplant\(/.test(text(f)), f + ' uses a stock tree');
for (const id of ['valley','valley-autumn','lake']) {
  const l = JSON.parse(text('blueprints/' + id + '.json')).layers;
  for (const p of l.plants) assert(l.trees[p.tree], id + ' is missing tree ' + p.tree);
}
// urban rules: present in the skill, and no bare lit material on anything solid
assert(text('SKILL.md').includes('## 3D Anime Urban Rules') && (text('SKILL.md').match(/- \[ \]/g) ?? []).length >= 6);
for (const f of ['world','vehicles','tree','clouds','builds','metric','plants','plantsDay']) assert(!/new THREE\.Mesh(Standard|Physical|Lambert|Phong|Toon)Material/.test(text('engine/photo/' + f + '.ts')), f + ' must use paint()');
// every photo scene says what kind of place and light it is, and every option is documented
const guide = text('references/PROFILES.md'), profiles = text('engine/photo/profiles.ts'), aging = text('engine/photo/weather.ts');
const names = (src, from, to) => [...src.slice(src.indexOf(from), src.indexOf(to)).matchAll(/^  '?([a-z-]+)'?[:(]/gm)].map(m => m[1]);
const places = names(profiles, 'PLACES', 'LIGHTS:'), lights = names(profiles, 'LIGHTS:', 'const plain'), materials = names(aging, 'RECIPES', 'MATERIALS');
assert(places.length === 8 && lights.length === 5 && materials.length === 10);
for (const n of [...places, ...lights, ...materials]) assert(guide.includes('| `' + n + '`'), n + ' is missing from PROFILES.md');
for (const id of ['shibuya','town','materials']) {
  const s = JSON.parse(text('scenes/' + id + '.json'));
  assert(places.includes(s.profile?.place) && lights.includes(s.profile.light) && s.profile.why, id + ' needs a profile');
  for (const b of s.buildings) assert(!b.wall.material || materials.includes(b.wall.material), 'Unknown material ' + b.wall.material);
}
// people: drawings stepped by distance, never solid pegs
const crowd = text('engine/photo/crowd.ts'), sheet = text('engine/photo/crowdSprites.ts');
assert(!/Capsule|Cylinder|SphereGeometry|BoxGeometry/.test(crowd), 'People must be drawn, not modelled');
assert(/WALK=12/.test(sheet) && /VIEWS=5/.test(sheet) && /aWalkSpeed\*uTime\/\(/.test(crowd) && /customDepthMaterial/.test(crowd));
// close and rural scenes: every part has a known, documented type, and nobody is drawn close to the camera
const close = JSON.parse(text('scenes/seaside-crossing.json')), kit = text('engine/photo/builds.ts'), rural = JSON.parse(text('scenes/rural-station.json')),
  kinds = [kit.match(/const KIND.*?=\{([^}]+)\}/)[1], text('engine/photo/metric.ts').match(/const METRIC.*?=\{([^}]+)\}/)[1], 'relief,water,falls,mist,snowfall,wall,slab,lantern,flagline,sails,baretree,cedar,rain,motes,rays,blocks,soffit,bark,canopy,grime,splash,keicar'].join(',').split(',').filter(k => !k.startsWith('...'));
for (const b of [...close.builds, ...rural.builds]) assert(kinds.includes(b.type), 'Unknown build ' + b.type);
for (const n of ['bali','venice','windmill','flags','lanterns','snow_inn','swiss','waterfall','crossing','station','cafe','dusk_street','rain_store','isekai_town','isekai_ruins']) for (const b of JSON.parse(text(`scenes/${n}.json`)).builds) assert(kinds.includes(b.type), n + ': unknown build ' + b.type);
for (const k of kinds) assert((text('references/CLOSEUP.md') + text('references/RURAL.md') + text('references/SCENERY.md')).includes('`' + k + '`'), k + ' is undocumented');
assert(!existsSync('engine/photo/figure.ts') && !close.figures && !rural.figures && !close.crowd && !rural.crowd, 'No people close to the camera');
assert(/crowds===false/.test(crowd) && text('SKILL.md').includes('people policy'));
assert(places.includes(rural.profile.place) && /uSpill/.test(text('engine/photo/util.ts')));
assert(places.includes(close.profile.place) && close.photo.near < 1 && close.plan.removed);
for (const id of ['shibuya','town']) {   // a crowd is far texture only: nobody taller than 5% of the frame
  const {photo:p, crowd:c, crowds} = JSON.parse(text('scenes/' + id + '.json')); if (!c || crowds === false) continue;
  const foot = Math.max(...[...(c.walk ?? []).flatMap(w => w.path), ...(c.stand ?? []).flatMap(w => w.area)].map(q => q[1]));
  assert(1.7 * (foot - p.horizon) / p.eye / p.height < .05, id + ' has people too close to the camera');
}
// daylight nature rules: written down, switched on by day only, and never by night
assert(text('SKILL.md').includes('## Daylight nature and softness rules'));
const block = n => profiles.slice(profiles.indexOf(n, profiles.indexOf('LIGHTS:'))).split('\n')[0];
for (const n of ['clear-day','golden-hour','overcast']) assert(/day:1/.test(block(n)) && /optics:/.test(block(n)), n + ' needs the daylight rules');
for (const n of ['dusk','night']) assert(!/day:1|optics:/.test(block(n)), n + ' must keep its own painters');
const dayOnly = rural.builds.map(b => b.when === 'day'), first = dayOnly.indexOf(true);
assert(first < 0 || dayOnly.slice(first).every(Boolean), 'Day-only builds go at the end, or night changes');
for (const k of ['pocket','veils','air','soft','dry']) assert(text('references/RURAL.md').includes('`' + k + '`'), k + ' is undocumented');
const stage = text('engine/photo/stage.ts');
assert(/tNormal/.test(stage) && /tNDepth/.test(stage) && Number(stage.match(/mapSize\.set\((\d+)/)[1]) >= 4096, 'Ink pass or shadow map missing');
assert(text('CHANGELOG.md').includes('## ' + JSON.parse(text('package.json')).version), 'Log this version in CHANGELOG.md');
// the painted finish is on for every light, and the rooftop scenes point at real views
for (const n of lights) assert(/painted:\{/.test(block(n)), n + ' needs a painted row');
const views = text('engine/classic/views.ts');
for (const n of ['rooftop_west','rooftop_entrance','rooftop_east','rooftop_south','town_west','town_north','town_east','town_south']) {
  const s = JSON.parse(text('scenes/' + n + '.json'));
  assert(s.kind === 'rooftop' && views.includes(s.view) && s.camera.move.length === 2, n + ' is not a rooftop scene');
}
const conflict = spawnSync(process.execPath, ['render.mjs','unused.png','scene=alpine&view=tree'], {encoding:'utf8'});
assert.match(conflict.stderr, /Choose a classic view/);
console.log('Verified presets, offline bundle, documentation links and CLI mode selection.');
