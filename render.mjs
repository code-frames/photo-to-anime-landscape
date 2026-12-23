import {existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';

const [file, query = 'width=960', input] = process.argv.slice(2);
if (!file?.endsWith('.png')) throw Error('Use node render.mjs output.png "width=960" [scene.json]');
if (existsSync(file)) throw Error('Output already exists. Choose a new PNG filename.');
const params = new URLSearchParams(query);
if (params.has('view') && (params.has('scene') || input)) {
  throw Error('Choose a classic view or a landscape scene.');
}
const chrome = [process.env.CHROME,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  (process.env.LOCALAPPDATA||'')+'/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'];
const browser = chrome.find(path => path && existsSync(path)) || 'chromium';
const profile = mkdtempSync(join(tmpdir(), 'landscape-'));
try {
  let url = new URL('viewer.html', import.meta.url);
  if (input) {
    const value = JSON.parse(readFileSync(input, 'utf8').replace(/^\uFEFF/, ''));
    const scene = value?.SCENE_BLUEPRINT ?? value;
    const photo = ['photo', 'rooftop'].includes(scene?.kind);
    if (!photo && (!scene?.camera || !scene.palette)) throw Error('Expected a scene blueprint with camera and palette.');
    if (photo) url = new URL('photo.html', import.meta.url);
    const raw = JSON.stringify(scene).replaceAll('<', '\\u003c');
    const html = readFileSync(url, 'utf8').replace('id="blueprint">', () => 'id="blueprint">' + raw);
    url = pathToFileURL(join(profile, 'landscape.html'));
    writeFileSync(url, html);
  }
  params.set('export', '1');
  url.search = params.toString();
  const result = spawnSync(browser, [
    '--user-data-dir=' + profile, '--headless', '--no-first-run', '--disable-background-networking',
    '--dump-dom', '--use-gl=angle', '--disable-accelerated-2d-canvas',
    ...(process.env.SOFTWARE_GL === '1' ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : []),
    url.href
  ], {encoding:'utf8', windowsHide:true, maxBuffer:64*1024*1024, timeout:1200000});
  if (result.error?.code === 'ENOENT') throw Error('Install Google Chrome or Microsoft Edge, or set CHROME to the browser file.');
  if (result.error) throw result.error;
  const data = result.stdout.match(/<body[^>]*>data:image\/png;base64,(iVBOR[\w+/=]+)/);
  if (!data || result.status !== 0) {
    const detail = result.stdout.match(/<main>([^<]*)<\/main>/)?.[1] || '';
    throw Error('Render failed. Exit ' + result.status + ' ' + detail + ' ' + result.stderr.slice(-900));
  }
  writeFileSync(file, Buffer.from(data[1], 'base64'), {flag:'wx'});
  console.log('Saved', file);
} finally {
  rmSync(profile, {recursive:true, force:true, maxRetries:5});
}
