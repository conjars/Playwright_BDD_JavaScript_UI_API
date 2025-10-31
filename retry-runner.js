import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rerunFile = path.join(process.cwd(), '@rerun.txt');

// Check if rerun file exists
if (!fs.existsSync(rerunFile)) {
    console.log('No failed scenarios to retry');
    process.exit(0);
}

// Read failed scenarios
const failedScenarios = fs.readFileSync(rerunFile, 'utf8')
    .split('\n')
    .filter(line => line.trim());

if (failedScenarios.length === 0) {
    console.log('No failed scenarios to retry');
    process.exit(0);
}

console.log(`Retrying ${failedScenarios.length} failed scenarios...`);

// Construct cucumber command for retrying failed scenarios
const cucumberCommand = `cucumber-js ${failedScenarios.join(' ')} --require cucumber.js --require step-definitions/**/*.js -f json:cucumber_retry_report.json --publish-quiet`;

// Execute retry
exec(cucumberCommand, (error, stdout, stderr) => {
    console.log(stdout);
    if (stderr) console.error(stderr);
    
    // Clean up rerun file
    fs.unlinkSync(rerunFile);
    
    if (error) {
        console.error('Some scenarios still failed after retry');
        process.exit(1);
    }
    
    console.log('Retry completed successfully');
});
