// Render a moving shot: node film.mjs out.mp4 "width=1920" scene.json [seconds] [fps]
// One browser page paints every frame and posts it to a local server, which feeds ffmpeg in order.
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {existsSync,mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const [file,query='width=1920',input,sec,rate]=process.argv.slice(2);
if(!file?.endsWith('.mp4'))throw Error('Use node film.mjs output.mp4 "width=1920" [scene.json] [seconds] [fps]');
if(existsSync(file))throw Error('Output already exists. Choose a new MP4 filename.');
let html=readFileSync(new URL('viewer.html',import.meta.url),'utf8'),blueprint;
if(input){
  const value=JSON.parse(readFileSync(input,'utf8').replace(/^\uFEFF/,''));
  blueprint=value?.SCENE_BLUEPRINT??value;
  if(['photo','rooftop'].includes(blueprint?.kind))html=readFileSync(new URL('photo.html',import.meta.url),'utf8');
  html=html.replace('id="blueprint">',()=>'id="blueprint">'+JSON.stringify(blueprint).replaceAll('<','\\u003c'));
}
const fps=Number(rate||30),seconds=Number(sec||blueprint?.layers?.seconds||blueprint?.camera?.seconds||8),total=Math.round(seconds*fps);
if(!(total>0)||total>9000)throw Error('Check seconds and fps');
const chrome=[process.env.CHROME,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  (process.env.LOCALAPPDATA||'')+'/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium','/usr/bin/chromium-browser'].find(p=>p&&existsSync(p));
if(!chrome)throw Error('Install Google Chrome or Microsoft Edge, or set CHROME to the browser file.');
const profile=mkdtempSync(join(tmpdir(),'film-'));
const ff=spawn(process.env.FFMPEG||'ffmpeg',['-v','error','-n','-f','image2pipe','-c:v','mjpeg','-framerate',String(fps),'-i','-',
  '-vf','crop=trunc(iw/2)*2:trunc(ih/2)*2,scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-crf','14','-preset','medium','-pix_fmt','yuv420p',
  '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',file],{stdio:['pipe','inherit','inherit']});
let browser,done=false,timer;
const finish=(error)=>{
  if(done)return;done=true;clearTimeout(timer);browser?.kill();server.close();server.closeAllConnections?.();
  ff.stdin.end();
  ff.on('close',code=>{
    setTimeout(()=>{try{rmSync(profile,{recursive:true,force:true,maxRetries:5})}catch{}
      if(error||code){console.error(error||'ffmpeg exit '+code);process.exit(1)}
      console.log('Saved',file,total+' frames');process.exit(0)},300);
  });
};
const alive=()=>{clearTimeout(timer);timer=setTimeout(()=>finish('No frame for 3 minutes'),180000)};
const server=createServer((req,res)=>{
  if(req.method==='GET'){res.setHeader('content-type','text/html');res.end(html);return}
  const parts=[];req.on('data',d=>parts.push(d)).on('end',()=>{
    alive();
    if(req.url==='/error'){res.end();finish(Buffer.concat(parts).toString());return}
    if(req.url==='/done'){res.end();finish();return}
    ff.stdin.write(Buffer.concat(parts),()=>res.end());
  });
});
ff.on('error',e=>finish('Install ffmpeg or set FFMPEG. '+e.message));
server.listen(0,'127.0.0.1',()=>{
  const q=new URLSearchParams(query);q.set('film',String(total));q.set('fps',String(fps));
  browser=spawn(chrome,['--user-data-dir='+profile,'--headless=new','--no-first-run','--disable-background-networking','--use-gl=angle',
    '--window-size=1280,720','http://127.0.0.1:'+server.address().port+'/?'+q],{stdio:'ignore',windowsHide:true});
  browser.on('error',e=>finish(e.message));alive();
});
