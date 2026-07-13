import { chromium } from 'playwright';

const browser = await chromium.launch();

async function slices(page, name, n = 6) {
  const vh = 900;
  const total = await page.evaluate(() => document.body.scrollHeight);
  const steps = Math.min(n, Math.max(1, Math.ceil(total / vh)));
  for (let i = 0; i < steps; i++) {
    await page.evaluate(y => window.scrollTo(0, y), i * vh);
    await page.waitForTimeout(900);
    await page.screenshot({ path: `refs/x-${name}-${i}.png` });
  }
}

async function dumpText(page, name) {
  const txt = await page.evaluate(() => {
    const pick = [...document.querySelectorAll('h1,h2,h3,nav a,button,.section,section')]
      .map(e => (e.tagName + ': ' + (e.innerText || '').trim().replace(/\s+/g,' ')).slice(0, 120))
      .filter(s => s.length > 6);
    return [...new Set(pick)].slice(0, 60).join('\n');
  });
  console.log(`\n===== ${name} =====\n${txt}`);
}

// ---------- yocrrz : WebGL / canvas intro ----------
{
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto('https://yocrrz.is-a.dev/', { waitUntil: 'load', timeout: 45000 }).catch(()=>{});
  await p.waitForTimeout(4000);
  // try to skip/enter intro
  await p.mouse.click(720, 450).catch(()=>{});
  await p.keyboard.press('Enter').catch(()=>{});
  await p.waitForTimeout(3500);
  await p.screenshot({ path: 'refs/x-yocrrz-hero.png' });
  await slices(p, 'yocrrz', 6);
  await dumpText(p, 'yocrrz');
  await p.close();
}

// ---------- xque : PhoenixBIOS boot ----------
{
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto('https://xque.dev/', { waitUntil: 'load', timeout: 45000 }).catch(()=>{});
  await p.waitForTimeout(2500);
  await p.screenshot({ path: 'refs/x-xque-boot.png' });
  // boot: press Enter to "Start Windows Normally"
  await p.keyboard.press('Enter').catch(()=>{});
  await p.waitForTimeout(5000);
  await p.screenshot({ path: 'refs/x-xque-after1.png' });
  await p.mouse.click(720, 450).catch(()=>{});
  await p.keyboard.press('Enter').catch(()=>{});
  await p.waitForTimeout(5000);
  await p.screenshot({ path: 'refs/x-xque-after2.png' });
  await dumpText(p, 'xque');
  await p.close();
}

// ---------- zayarshein : lazy-loaded desktop-OS ----------
{
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto('https://www.zayarshein.com/', { waitUntil: 'networkidle', timeout: 45000 }).catch(()=>{});
  await p.waitForTimeout(2500);
  await slices(p, 'zayar', 8);
  await dumpText(p, 'zayar');
  await p.close();
}

await browser.close();
console.log('\ndone');
