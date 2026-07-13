import { chromium } from 'playwright';
const url = 'file://' + process.cwd() + '/index.html';
const b = await chromium.launch({ args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist'] });
const errs=[]; 
async function cap(world, file){
  const p = await b.newPage({ viewport:{width:1200,height:760} });
  p.on('pageerror',e=>errs.push(file+': '+e.message));
  // seed world (fresh boot: clear booted)
  await p.goto(url,{waitUntil:'domcontentloaded'});
  await p.evaluate(w=>{try{localStorage.setItem('world',w);localStorage.removeItem('booted')}catch(e){}}, world);
  await p.reload({waitUntil:'domcontentloaded'});
  await p.waitForTimeout(650);                 // mid-boot
  await p.screenshot({ path:file });
  await p.close();
}
await cap('wired','refs/load-wired.png');
await cap('real','refs/load-real.png');
console.log('errors:', errs.length?errs:'none');
await b.close();
