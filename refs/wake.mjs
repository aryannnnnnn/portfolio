import { chromium } from 'playwright';
const url='http://localhost:8791/index.html';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist']});
const errs=[]; const p=await b.newPage({viewport:{width:1240,height:820}});
p.on('pageerror',e=>errs.push('PAGEERR '+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
await p.goto(url,{waitUntil:'networkidle'});
await p.evaluate(()=>{try{localStorage.clear()}catch(e){}});          // fresh visitor
await p.reload({waitUntil:'networkidle'});
await p.keyboard.press('Enter');                                       // skip boot
await p.waitForTimeout(1500);
// globals present?
const g = await p.evaluate(()=>({navi:!!window.NAVI,term:!!window.WiredTerminal,audio:!!window.WiredAudio,layers:!!window.WiredLayers}));
// scroll to update layer HUD + trigger navi reactions
await p.evaluate(async()=>{ for(const y of [800,1600,2400,3200]){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,500));} window.scrollTo(0,0); });
await p.waitForTimeout(600);
const hud = await p.evaluate(()=>document.querySelector('.layer-hud')?.textContent);
const meter = await p.evaluate(()=>document.getElementById('naviMeter')?.textContent);
await p.screenshot({path:'refs/wake-main.png'});
// terminal: open via backtick, run commands
await p.keyboard.press('Backquote'); await p.waitForTimeout(300);
const termOpen = await p.evaluate(()=>window.WiredTerminal.isOpen());
await p.fill('#wtermInput','ls'); await p.press('#wtermInput','Enter');
await p.fill('#wtermInput','cd projects'); await p.press('#wtermInput','Enter');
await p.fill('#wtermInput','ls'); await p.press('#wtermInput','Enter');
await p.fill('#wtermInput','cat project-one'); await p.press('#wtermInput','Enter');
await p.waitForTimeout(300);
await p.screenshot({path:'refs/wake-term.png'});
await p.keyboard.press('Escape'); await p.waitForTimeout(200);
// sound toggle (no audio device, just ensure no throw)
let soundRes='n/a';
try{ soundRes = await p.evaluate(()=>{const r=window.WiredAudio.toggle(); return String(r);}); }catch(e){ soundRes='THREW '+e.message; }
// konami -> layer 13
for(const k of ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a']){ await p.keyboard.press(k); }
await p.waitForTimeout(400);
const l13 = await p.evaluate(()=>document.querySelector('.layer13')?.classList.contains('show'));
await p.screenshot({path:'refs/wake-l13.png'});
console.log('globals:', JSON.stringify(g));
console.log('layer HUD:', JSON.stringify(hud), '| meter:', JSON.stringify(meter));
console.log('terminal opened:', termOpen, '| sound toggle:', soundRes, '| layer13 shown:', l13);
console.log('errors:', errs.length?errs:'none');
await b.close();
