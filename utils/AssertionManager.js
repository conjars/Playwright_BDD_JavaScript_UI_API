import { expect } from '@playwright/test';
import allure from '@wdio/allure-reporter';

class AssertionManager {
    constructor() {
        this.softAssertions = [];
        this.hardAssertions = [];
        this.assertionMetrics = {
            total: 0,
            passed: 0,
            failed: 0,
            softAssertionsFailed: 0,
            hardAssertionsFailed: 0,
            executionTime: 0
        };
    }

    /**
     * Hard assertion that fails immediately
     * @param {function} assertion - Assertion function
     * @param {string} message - Assertion message
     */
    async hardAssert(assertion, message, options = {}) {
        const startTime = Date.now();
        try {
            await assertion();
            this.hardAssertions.push({
                message,
                status: 'passed',
                timestamp: new Date().toISOString(),
                duration: Date.now() - startTime,
                type: options.type || 'general',
                priority: options.priority || 'medium'
            });
            
            this.updateMetrics('passed', 'hard');
            
            // Add to Allure report
            allure.addStep(message, { status: 'passed' });
            
        } catch (error) {
            const assertionError = {
                message,
                status: 'failed',
                error: error.message,
                timestamp: new Date().toISOString(),
                duration: Date.now() - startTime,
                type: options.type || 'general',
                priority: options.priority || 'medium',
                stackTrace: error.stack,
                screenshot: options.screenshot || null
            };
            
            this.hardAssertions.push(assertionError);
            this.updateMetrics('failed', 'hard');
            
            // Add to Allure report
            allure.addStep(message, {
                status: 'failed',
                details: error.message
            });
            
            throw error;
        }
    }

    /**
     * Soft assertion that collects failures but continues execution
     * @param {function} assertion - Assertion function
     * @param {string} message - Assertion message
     */
    async softAssert(assertion, message) {
        try {
            await assertion();
            this.softAssertions.push({
                message,
                status: 'passed'
            });
        } catch (error) {
            this.softAssertions.push({
                message,
                status: 'failed',
                error: error.message
            });
        }
    }

    /**
     * Clear all assertions
     */
    clearAssertions() {
        this.softAssertions = [];
        this.hardAssertions = [];
        this.assertionMetrics = {
            total: 0,
            passed: 0,
            failed: 0,
            softAssertionsFailed: 0,
            hardAssertionsFailed: 0,
            executionTime: 0
        };
    }

    /**
     * Verify all soft assertions
     */
    async verifyAll() {
        const failures = this.softAssertions.filter(a => a.status === 'failed');
        if (failures.length > 0) {
            const errorMessage = failures
                .map(f => `${f.message}: ${f.error}`)
                .join('\n');
            throw new Error(`Soft assertions failed:\n${errorMessage}`);
        }
    }

    /**
     * Clear all assertions
     */
    clearAssertions() {
        this.softAssertions = [];
        this.hardAssertions = [];
    }

    /**
     * Get assertion results
     */
    getResults() {
        return {
            soft: this.softAssertions,
            hard: this.hardAssertions
        };
    }

    /**
     * Common assertions for Excel data
     */
    async verifyExcelData(actual, expected, options = {}) {
        const { strict = false } = options;

        if (strict) {
            // Hard assertions for critical data
            await this.hardAssert(
                () => expect(actual).toEqual(expected),
                'Excel data should match exactly'
            );
        } else {
            // Soft assertions for non-critical data
            await this.softAssert(
                () => expect(actual).toMatchObject(expected),
                'Excel data should partially match'
            );
        }
    }

    /**
     * Verify cell values
     */
    async verifyCellValue(actual, expected, options = {}) {
        const { tolerance = 0, strict = false } = options;

        const assertion = async () => {
            if (typeof actual === 'number' && typeof expected === 'number') {
                expect(Math.abs(actual - expected)).toBeLessThanOrEqual(tolerance);
            } else {
                expect(actual).toEqual(expected);
            }
        };

        if (strict) {
            await this.hardAssert(
                assertion,
                `Cell value should be ${expected} (tolerance: ${tolerance})`
            );
        } else {
            await this.softAssert(
                assertion,
                `Cell value should be ${expected} (tolerance: ${tolerance})`
            );
        }
    }

    /**
     * Update assertion metrics
     */
    updateMetrics(status, type) {
        this.assertionMetrics.total++;
        this.assertionMetrics[status === 'passed' ? 'passed' : 'failed']++;
        if (status === 'failed') {
            this.assertionMetrics[`${type}AssertionsFailed`]++;
        }
    }

    /**
     * Generate detailed assertion report
     */
    async generateDetailedReport() {
        const report = {
            summary: {
                total: this.assertionMetrics.total,
                passed: this.assertionMetrics.passed,
                failed: this.assertionMetrics.failed,
                passRate: (this.assertionMetrics.passed / this.assertionMetrics.total * 100).toFixed(2) + '%'
            },
            softAssertions: this.analyzeSoftAssertions(),
            hardAssertions: this.analyzeHardAssertions(),
            trends: this.calculateTrends(),
            recommendations: this.generateRecommendations()
        };

        // Add to Allure
        allure.addAttachment(
            'Assertion Report',
            JSON.stringify(report, null, 2),
            'application/json'
        );

        return report;
    }

    /**
     * Analyze soft assertions
     */
    analyzeSoftAssertions() {
        return {
            total: this.softAssertions.length,
            passed: this.softAssertions.filter(a => a.status === 'passed').length,
            failed: this.softAssertions.filter(a => a.status === 'failed').length,
            failures: this.softAssertions
                .filter(a => a.status === 'failed')
                .map(a => ({
                    message: a.message,
                    error: a.error,
                    timestamp: a.timestamp,
                    type: a.type
                }))
        };
    }

    /**
     * Analyze hard assertions
     */
    analyzeHardAssertions() {
        return {
            total: this.hardAssertions.length,
            passed: this.hardAssertions.filter(a => a.status === 'passed').length,
            failed: this.hardAssertions.filter(a => a.status === 'failed').length,
            failures: this.hardAssertions
                .filter(a => a.status === 'failed')
                .map(a => ({
                    message: a.message,
                    error: a.error,
                    timestamp: a.timestamp,
                    type: a.type,
                    priority: a.priority
                }))
        };
    }

    /**
     * Calculate assertion trends
     */
    calculateTrends() {
        const timeWindows = this.groupAssertionsByTimeWindow();
        return {
            passRateOverTime: this.calculatePassRateByWindow(timeWindows),
            failurePatterns: this.identifyFailurePatterns(),
            performanceMetrics: {
                averageExecutionTime: this.calculateAverageExecutionTime(),
                slowestAssertions: this.identifySlowestAssertions()
            }
        };
    }

    /**
     * Generate recommendations based on assertion results
     */
    generateRecommendations() {
        const recommendations = [];
        const failureAnalysis = this.analyzeFailurePatterns();

        if (failureAnalysis.commonPatterns.length > 0) {
            recommendations.push({
                type: 'failure_pattern',
                message: 'Common failure patterns detected',
                details: failureAnalysis.commonPatterns
            });
        }

        if (this.assertionMetrics.softAssertionsFailed > 0) {
            recommendations.push({
                type: 'soft_assertions',
                message: 'Consider reviewing soft assertion strategy',
                details: 'High number of soft assertion failures detected'
            });
        }

        return recommendations;
    }

    /**
     * Analyze failure patterns
     */
    analyzeFailurePatterns() {
        const allFailures = [
            ...this.softAssertions.filter(a => a.status === 'failed'),
            ...this.hardAssertions.filter(a => a.status === 'failed')
        ];

        const patterns = {};
        allFailures.forEach(failure => {
            const key = failure.error;
            patterns[key] = (patterns[key] || 0) + 1;
        });

        return {
            commonPatterns: Object.entries(patterns)
                .filter(([_, count]) => count > 1)
                .map(([error, count]) => ({
                    error,
                    occurrences: count
                }))
        };
    }
}

export { AssertionManager };
