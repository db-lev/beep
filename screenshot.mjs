import puppeteer from 'puppeteer';

const browser = await puppeteer.launch({
  args: ['--no-sandbox', '--disable-setuid-sandbox']
});

const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080 });

console.log('Navigating to storage page...');
await page.goto('http://localhost:5000/storage', { waitUntil: 'networkidle0' });

console.log('Waiting for page to load...');
await page.waitForTimeout(3000);

console.log('Looking for By Sponsor button...');
const sponsorButton = await page.$('button:has-text("By Sponsor")');
if (sponsorButton) {
  console.log('Clicking By Sponsor tab...');
  await sponsorButton.click();
  await page.waitForTimeout(2000);
}

console.log('Taking screenshot...');
await page.screenshot({ path: 'by_sponsor_tab.png', fullPage: true });

console.log('Screenshot saved as by_sponsor_tab.png');

await browser.close();