/**************************************************/

/**  
* @author Evernorth Automation Team
* @company Evernorth
* @framework UI-API-DB Automation Framework
* @description Cucumber HTML Reporter Configuration
*/

/**************************************************/

import reporter from 'cucumber-html-reporter';
import path from 'path';
import fs from 'fs';
import os from 'os';
import { fileURLToPath } from 'url';
import { exec } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Get execution environment details
const getExecutionDetails = () => {
  return {
    platform: `${os.type()} ${os.release()}`,
    osArch: os.arch(),
    cpuCores: os.cpus().length,
    totalMemory: `${Math.round(os.totalmem() / (1024 * 1024 * 1024))} GB`,
    nodeVersion: process.version,
    datetime: new Date().toLocaleString()
  };
};

// Function to get the duration in a readable format
const formatDuration = (durationInNanos) => {
    const durationInMillis = durationInNanos / 1000000;
    const hours = Math.floor(durationInMillis / (60 * 60 * 1000));
    const minutes = Math.floor((durationInMillis % (60 * 60 * 1000)) / (60 * 1000));
    const seconds = Math.floor((durationInMillis % (60 * 1000)) / 1000);
    const millis = durationInMillis % 1000;

    return `${hours}h ${minutes}m ${seconds}s ${millis}ms`;
};

// Function to open report in Chrome
async function openReport(reportPath) {
  const command = process.platform === 'win32'
    ? `start chrome "${reportPath}"`
    : `google-chrome "${reportPath}"`;
    
  return new Promise((resolve, reject) => {
    exec(command, (error) => {
      if (error) {
        console.error('Could not open Chrome, trying default browser...');
        import('open').then(open => {
          open.default(reportPath)
            .then(resolve)
            .catch(reject);
        });
      } else {
        resolve();
      }
    });
  });
}

// These options will be used at the time of HTML Report generation
const executionDetails = getExecutionDetails();
const options = {
  theme: 'bootstrap',
  jsonFile: 'cucumber_report.json',
  output: 'reports/cucumber_report.html',
  reportSuiteAsScenario: true,
  scenarioTimestamp: true,
  launchReport: false,
  screenshotsDirectory: 'reports/screenshots/',
  storeScreenshots: true,
  noInlineScreenshots: false,
  brandTitle: 'Automation Test Report',
  name: 'Playwright BDD Test Results',
  columnLayout: 2,
  hideMetadata: false,
  metadata: {
    'App Version': '2.0.0',
    'Test Environment': process.env.ENV || 'STAGING',
    'Browser': process.env.BROWSER || 'chrome',
    'Platform': executionDetails.platform,
    'OS Architecture': executionDetails.osArch,
    'CPU Cores': executionDetails.cpuCores,
    'Total Memory': executionDetails.totalMemory,
    'Node Version': executionDetails.nodeVersion,
    'Execution DateTime': executionDetails.datetime
  },
  customStyle: `
    .report-container { padding: 20px; }
    .features-chart, .scenarios-chart { width: 49%; display: inline-block; }
    .step-container { margin-bottom: 10px; }
    .step-details { padding: 5px 10px; }
    .screenshot { max-width: 100%; border: 1px solid #ddd; margin: 10px 0; }
    .description { font-style: italic; color: #666; }
    .feature-heading { background-color: #f8f9fa; padding: 10px; }
    .scenario-heading { background-color: #e9ecef; }
    .step-row { border-bottom: 1px solid #eee; }
    .step-duration { font-size: 0.9em; color: #666; }
    .metadata-container { background-color: #f8f9fa; padding: 15px; border-radius: 5px; }
  `,
}

// Generate the report and then open it in the default browser
reporter.generate(options, function(err, result) {
  if (err) {
    console.error('Error generating report:', err);
    return;
  }
  console.log('🚀 Cucumber HTML report generated successfully 👍');
  
  // Get the absolute path to the report
  const reportPath = path.resolve(options.output);
  
  // Open the report in the default browser
  openReport(reportPath)
    .then(() => console.log('Report opened in browser successfully'))
    .catch(err => console.error('Error opening report:', err));
});

