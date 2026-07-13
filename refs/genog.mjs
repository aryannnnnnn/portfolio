import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await p.goto('file://' + process.cwd() + '/refs/og-card.html', { waitUntil: 'networkidle' });
await p.waitForTimeout(400);
await p.screenshot({ path: 'og.png' });
console.log('og.png written');
await b.close();
