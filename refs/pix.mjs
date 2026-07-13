import { chromium } from 'playwright';
const url = 'file://' + process.cwd() + '/index.html';
const b = await chromium.launch({ args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport:{width:1440,height:900} });
await p.goto(url,{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{try{localStorage.setItem('booted','1')}catch(e){}});
await p.reload({waitUntil:'domcontentloaded'});
await p.waitForTimeout(1500);
const info = await p.evaluate(()=>{
  const c=document.getElementById('gl');
  const gl=c.getContext('webgl');
  const px=new Uint8Array(4);
  gl.readPixels(c.width>>1, c.height>>1, 1,1, gl.RGBA, gl.UNSIGNED_BYTE, px);
  const corner=new Uint8Array(4);
  gl.readPixels(2,2,1,1,gl.RGBA,gl.UNSIGNED_BYTE,corner);
  return {w:c.width,h:c.height,cw:c.clientWidth,ch:c.clientHeight,center:[...px],corner:[...corner]};
});
console.log(JSON.stringify(info));
await b.close();
