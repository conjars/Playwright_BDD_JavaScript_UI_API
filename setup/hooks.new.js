const playwright = require('playwright');
const { Before, After, BeforeAll, AfterAll, Status, AfterStep } = require('@cucumber/cucumber');
const fs = require('fs');
const path = require('path');
const config = require('../config/ConfigManager');

// Utility function to take screenshot
async function takeScreenshot(page, name) {
  const screenshotsDir = path.join(process.cwd(), 'reports', 'screenshots');
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  }
  const screenshotPath = path.join(screenshotsDir, `${name}.png`);
  await page.screenshot({ path: screenshotPath, fullPage: true });
  return screenshotPath;
}

// To launch the browser before all the scenarios
BeforeAll(async () => {
  const browserConfig = config.getBrowserConfig();
  console.log(`Launch Browser: ${browserConfig.name} (Headless: ${browserConfig.headless})`);
  
  global.browser = await playwright[browserConfig.name].launch({
    headless: browserConfig.headless,
    slowMo: browserConfig.slowMo
  });
});

// To close the browser after all the scenarios
AfterAll(async () => {
  console.log('Close Browser');
  await global.browser.close();
});

// Before every scenario, Create new context and page
Before(async () => {
  console.log('Create new context and page');
  global.context = await global.browser.newContext();
  global.page = await global.context.newPage();
});

// Take screenshot after each step
AfterStep(async function ({ pickleStep }) {
  try {
    const timestamp = new Date().toISOString().replace(/[^0-9]/g, '');
    const stepName = pickleStep.text.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 100);
    
    const screenshotPath = await takeScreenshot(
      global.page,
      `${stepName}_${timestamp}`
    );

    // Read and attach the screenshot
    const image = fs.readFileSync(screenshotPath);
    await this.attach(image.toString('base64'), 'image/png');

    // Attach step details
    await this.attach(
      `Step: ${pickleStep.text}\nTimestamp: ${new Date().toLocaleString()}`,
      'text/plain'
    );
  } catch (error) {
    console.error('Error taking screenshot:', error);
  }
});

// After every scenario, handle cleanup and error reporting
After(async function ({ pickle, result }) {
  try {
    if (result.status === Status.FAILED) {
      console.log(`Scenario failed: ${pickle.name}`);
      const timestamp = new Date().toISOString().replace(/[^0-9]/g, '');
      const screenshotPath = await takeScreenshot(
        global.page,
        `error_${pickle.name.replace(/[^a-zA-Z0-9]/g, '_')}_${timestamp}`
      );

      // Collect debug information
      const debugInfo = {
        url: await global.page.url(),
        title: await global.page.title(),
        timestamp: new Date().toISOString(),
        error: result.message
      };

      // Attach debug information
      await this.attach(JSON.stringify(debugInfo, null, 2), 'application/json');

      // Attach error screenshot
      const errorImage = fs.readFileSync(screenshotPath);
      await this.attach(errorImage.toString('base64'), 'image/png');
    }
  } catch (error) {
    console.error('Error in After hook:', error);
  } finally {
    console.log('Close context and page');
    await global.page.close();
    await global.context.close();
  }
});
