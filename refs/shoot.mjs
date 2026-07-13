import { chromium } from 'playwright';

const sites = [
  ['zayarshein', 'https://www.zayarshein.com/'],
  ['xque', 'https://xque.dev/'],
  ['yath', 'https://yath.dev/'],
  ['yocrrz', 'https://yocrrz.is-a.dev/'],
];

const browser = await chromium.launch();
for (const [name, url] of sites) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `refs/${name}.png`, fullPage: true });
    const title = await page.title();
    console.log(`OK  ${name}  "${title}"`);
  } catch (e) {
    console.log(`ERR ${name}  ${e.message.split('\n')[0]}`);
  }
  await page.close();
}
await browser.close();
