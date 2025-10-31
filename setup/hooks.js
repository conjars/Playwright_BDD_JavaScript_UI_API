/**
 * Cucumber Hooks Configuration
 * Handles test lifecycle events: setup, teardown, screenshots, and reporting
 */

import playwright from 'playwright';
import { Before, After, BeforeAll, AfterAll, AfterStep, Status } from '@cucumber/cucumber';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import config from '../config/ConfigManager.js';
import { retryAnalyzer } from '../utils/retryAnalyzer.js';
import { CleanupManager } from '../utils/CleanupManager.js';
import { AutoHealingLocator } from '../utils/AutoHealingLocator.js';
import { AssertionManager } from '../utils/AssertionManager.js';
import { log } from '../utils/Logger.js';

const cleanupManager = new CleanupManager();
const assertionManager = new AssertionManager();


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Utility function for taking screenshots
async function takeScreenshot(page, name) {
  try {
    if (!page || typeof page.screenshot !== 'function') {
      console.error('Page is not available for screenshots');
      return null;
    }

    const screenshotsDir = path.join(process.cwd(), 'reports', 'screenshots');
    
    if (!fs.existsSync(screenshotsDir)) {
      fs.mkdirSync(screenshotsDir, { recursive: true });
    }

    const screenshotPath = path.join(screenshotsDir, `${name}.png`);
    await page.screenshot({ path: screenshotPath, fullPage: true });

    return screenshotPath;
  } catch (error) {
    console.error('Error taking screenshot:', error);
    return null;
  }
}

// Launch browser before all tests
BeforeAll(async () => {
  log.startSuite('Test Execution Started');
  
  // Clean up before starting tests
  log.info('Cleaning up test artifacts...');
  await cleanupManager.cleanupTestArtifacts();

  const browser = config.getBrowserConfig();
  log.info(`Launching Browser: chromium (Headless: ${browser.headless})`);
  
  global.browser = await playwright.chromium.launch({
    headless: browser.headless,
    slowMo: browser.slowMo || 0
  });

  // Test execution started


});

// Close browser after all tests
AfterAll(async () => {
  log.info('Test execution completed, closing browser');
  await global.browser.close();
  log.endSuite();
});

// Create new context and page before each scenario
Before(async function({ pickle }) {
    const scenarioName = pickle.name;
    log.startTest(scenarioName);
    log.info(`Starting scenario: ${scenarioName}`);
    
    log.debug('Creating new browser context and page');
    global.context = await global.browser.newContext();
    global.page = await global.context.newPage();
    
    // Initialize test context
    global.autoHeal = new AutoHealingLocator();
    global.assert = assertionManager;
    
    // Clear previous assertions
    log.debug('Initializing test context and clearing previous assertions');
    assertionManager.clearAssertions();
});




// Clean up and handle failures after each scenario
After(async function ({ pickle, result, gherkinDocument }) {
  try {
    // Verify all soft assertions
    try {
      log.debug('Verifying soft assertions');
      await assertionManager.verifyAll();
    } catch (assertionError) {
      log.error('Soft assertions failed:', assertionError);
      result.status = Status.FAILED;

    }

    if (result.status === Status.FAILED) {
      log.error(`Scenario failed: ${pickle.name}`);
      
      // Record failure for retry
      const featureFile = gherkinDocument.uri;
      retryAnalyzer.recordFailure(featureFile, pickle.name);
      log.debug(`Recorded failure for retry: ${featureFile} - ${pickle.name}`);

      // Take error screenshot
      const timestamp = new Date().toISOString().replace(/[^0-9]/g, '');
      const screenshotPath = await takeScreenshot(
        global.page,
        `error_${pickle.name.replace(/[^a-zA-Z0-9]/g, '_')}_${timestamp}`
      );

      if (screenshotPath) {
        // Prepare error details
        const errorDetails = {
          scenarioName: pickle.name,
          error: result.message,
          url: (global.page && typeof global.page.url === 'function') ? await global.page.url() : 'N/A',
          timestamp: new Date().toISOString()
        };
        
        log.error('Scenario failure details:', errorDetails);
        
        // Attach error details and screenshot
        await this.attach(JSON.stringify(errorDetails, null, 2), 'application/json');

        const errorImage = fs.readFileSync(screenshotPath);
        await this.attach(errorImage.toString('base64'), 'image/png');

      }
    }
  } catch (error) {
    console.error('Error in After hook:', error);
  } finally {
    // Always close the context and page
    console.log('Close context and page');
    try { if (global.page) await global.page.close(); } catch (e) { /* ignore */ }
    try { if (global.context) await global.context.close(); } catch (e) { /* ignore */ }
  }
});
