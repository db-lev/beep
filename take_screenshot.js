const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  // Navigate to the storage page
  await page.goto('http://localhost:5000/storage');
  
  // Wait for the page to load
  await page.waitForTimeout(3000);
  
  // Click on the "By Sponsor" tab
  await page.click('button:has-text("By Sponsor")');
  
  // Wait for the view to update
  await page.waitForTimeout(2000);
  
  // Take a screenshot
  await page.screenshot({ path: 'by_sponsor_tab.png', fullPage: true });
  
  console.log('Screenshot saved as by_sponsor_tab.png');
  
  await browser.close();
})();
