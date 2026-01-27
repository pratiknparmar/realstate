// const { chromium, devices } = require('playwright');

// const iPhone = devices['iPhone 13']; // You can also try 'iPhone 13' or others

// (async () => {
//   const browser = await chromium.launch({ headless: false });

//   const context = await browser.newContext({
//     ...iPhone,
//   });

//   const page = await context.newPage();
//   await page.goto('http://localhost:3000');

//   // Optional: Screenshot
//   // await page.screenshot({ path: 'iphone-preview.png', fullPage: true });

//   // Optional: keep open for interaction
//   // await page.waitForTimeout(10000);
// })();
const { chromium, devices } = require('playwright');

const iPhone = devices['iPhone 13'];

(async () => {
  const browser = await chromium.launch({
    headless: false,
    devtools: true, // opens devtools like Chrome mobile view
  });

  const context = await browser.newContext({
    ...iPhone,
    isMobile: true,
    hasTouch: true,
  });

  const page = await context.newPage();
  await page.goto('http://localhost:3000');

  // keep open
  await page.waitForTimeout(999999);
})();
