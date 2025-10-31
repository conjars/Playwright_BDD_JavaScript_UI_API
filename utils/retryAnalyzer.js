import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import config from '../config/ConfigManager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class RetryAnalyzer {
    constructor() {
        this.failedScenarios = new Set();
        this.retriedScenarios = new Set();
        const defaultConfig = {
            enabled: true,
            maxRetries: 1,
            onlyFailures: true
        };
        this.retryConfig = (config.config || {}).retry || defaultConfig;
    }

    /**
     * Store failed scenario information
     * @param {string} featureFile - Feature file path
     * @param {string} scenarioName - Name of the failed scenario
     */
    recordFailure(featureFile, scenarioName) {
        const key = `${featureFile}:${scenarioName}`;
        if (!this.retriedScenarios.has(key)) {
            this.failedScenarios.add(key);
        }
    }

    /**
     * Check if a scenario should be retried
     * @param {string} featureFile - Feature file path
     * @param {string} scenarioName - Scenario name
     * @returns {boolean} - Whether to retry the scenario
     */
    shouldRetry(featureFile, scenarioName) {
        if (!this.retryConfig.enabled) return false;

        const key = `${featureFile}:${scenarioName}`;
        if (this.failedScenarios.has(key) && !this.retriedScenarios.has(key)) {
            this.retriedScenarios.add(key);
            return true;
        }
        return false;
    }

    /**
     * Generate rerun file for failed scenarios
     */
    generateRerunFile() {
        if (this.failedScenarios.size === 0) {
            console.log('No failed scenarios to retry');
            return;
        }

        const rerunContent = Array.from(this.failedScenarios)
            .map(key => {
                const [featureFile, scenarioName] = key.split(':');
                return `${featureFile}:${scenarioName}`;
            })
            .join('\n');

        const rerunPath = path.join(process.cwd(), '@rerun.txt');
        fs.writeFileSync(rerunPath, rerunContent);
        console.log(`Generated rerun file at: ${rerunPath}`);
        console.log(`Failed Scenarios: ${this.failedScenarios.size}`);
    }

    /**
     * Clear retry data
     */
    reset() {
        this.failedScenarios.clear();
        this.retriedScenarios.clear();
    }
}

const retryAnalyzer = new RetryAnalyzer();
export { retryAnalyzer };
