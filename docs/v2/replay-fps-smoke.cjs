const fs=require('node:fs');
const {chromium}=require(process.cwd()+'/node_modules/playwright-core');
const root='https://aatabarezz.github.io/';
const scenes={
  sarayburnu:[[430,108,-25],[-230,47,605],[-630,110,550]],
  haydarpasa:[[2650,54,2205],[2890,24,2097],[2740,34,2150]],
  karakoy:[[-450,43,-682],[-601,13,-695],[-650,58,-655]],
  uskudar:[[2330,112,-1370],[1430,65,-2650],[1850,92,-2000]],
  ayasofya:[[-220,117,875],[-435,61,630],[-270,65,745]],
  sultanahmet:[[-805,115,945],[-688,57,835],[-755,76,900]],
  topkapi:[[420,125,545],[-65,42,340],[195,76,420]],
  yeni:[[-770,72,-456],[-920,43,-270],[-900,70,-475]],
  hisarlar:[[6350,136,-7900],[6590,48,-7620],[6400,110,-7730]],
};
const dest='test-results/rubric-live-iskele/';
const report=fs.existsSync(dest+'desktop-fps.json')?JSON.parse(fs.readFileSync(dest+'desktop-fps.json')):{runs:{},visual:{},ui:{}};
function save(){fs.writeFileSync(dest+'desktop-fps.json',JSON.stringify(report,null,2));}
function fps(ms){const sorted=ms.slice().sort((a,b)=>a-b);const slow=sorted.slice(-Math.ceil(sorted.length*.01));return [+(1000/sorted[Math.floor(sorted.length/2)]).toFixed(1),+(1000/(slow.reduce((a,b)=>a+b,0)/slow.length)).toFixed(1)];}
async function main(){
 const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--enable-unsafe-swiftshader']});
 try {
 for(const [version,path] of [['V1','marti-play/'],['V2','marti-play-v2/']]){
   if(process.argv[2]&&process.argv[2]!==version) continue;
   const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1});
   const url=root+path;
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon')) errors.push(r.status()+' '+r.url())});
   await page.clock.setFixedTime(new Date('2026-12-13T13:00:00Z'));
   await page.route('**/main.mjs',async route=>{
    const response=await route.fetch();
    let body=await response.text();
    if(!body.includes('bird.root.position.copy(position)')) throw Error('Unrecognized build');
    body=body.replace('    bird.root.position.copy(position)',`    if(window.audit?.scene) {
      const a=window.audit;
      const p=a.scene[0], q=a.scene[2];
      const f=a.record? Math.min(1,Math.max(0,(now-a.record)/a.duration)):0;
      position.set(p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f,p[2]+(q[2]-p[2])*f);
      const v=a.scene[1];
      yaw=Math.atan2(v[0]-position.x,position.z-v[2]);pitch=0;bank=0;
      if(a.record&&elapsed>0&&f>0&&f<1)a.ms.push(elapsed);
    }
    bird.root.position.copy(position)`).replace('    camera.lookAt(look);',`    if(window.audit?.scene) {
      camera.position.copy(position);
      look.fromArray(window.audit.scene[1]);
      bird.root.position.set(position.x+14*Math.sin(yaw),position.y-5.5,position.z-14*Math.cos(yaw));
    }
    camera.lookAt(look);`);
    await route.fulfill({response,body});
   });
   await page.goto(url+'?diagnostics');
   await page.waitForFunction(()=>window.martiDiagnostics?.().near>=4);
   if(await page.locator('#conditions').count()) await page.selectOption('#conditions','day');
   report.runs[version]={};
   report.ui[version]={gpu:await page.evaluate(()=>{
     const gl=document.querySelector('canvas').getContext('webgl2');
     return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);
   }),errors};
   for(const name of ['sarayburnu','karakoy']){
    await page.evaluate(scene=>{window.audit={scene,ms:[]}},scenes[name]);
    await page.waitForTimeout(1300);
    await page.screenshot({path:dest+version+'-'+name+'-matched.png'});
    report.runs[version][name]=[];
    for(let i=0;i<1;i++){
     await page.evaluate(scene=>{window.audit={scene,ms:[]}},scenes[name]);await page.waitForTimeout(10000);
     await page.evaluate(()=>{window.audit.record=performance.now();window.audit.duration=20000;});
     await page.waitForTimeout(20100);
     const ms=await page.evaluate(()=>window.audit.ms);
     report.runs[version][name].push({fps:fps(ms),frames:ms.length});
     console.log(version,name,i+1,JSON.stringify(report.runs[version][name].at(-1)));
     save();
    }
   }
   await page.close();
 }
 }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1});
