import fs from 'fs/promises';
import path from 'path';
import ExcelJS from 'exceljs';
import Chart from 'chart.js';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class ExcelReportManager {
    constructor() {
        this.reportPath = path.join(process.cwd(), 'reports', 'excel');
        this.templates = {
            validation: path.join(__dirname, 'templates', 'validation-report.html'),
            performance: path.join(__dirname, 'templates', 'performance-report.html')
        };
    }

    /**
     * Generate comprehensive Excel processing report
     * @param {Object} results - Processing results
     * @returns {Promise<string>} - Path to report
     */
    async generateReport(results) {
        const timestamp = new Date().toISOString().replace(/[^0-9]/g, '');
        const reportDir = path.join(this.reportPath, timestamp);
        await fs.mkdir(reportDir, { recursive: true });

        // Generate different report components
        await Promise.all([
            this.generateValidationReport(results, reportDir),
            this.generatePerformanceReport(results, reportDir),
            this.generateErrorReport(results, reportDir),
            this.generateHealingReport(results, reportDir),
            this.generateDataQualityReport(results, reportDir)
        ]);

        // Generate summary report
        return this.generateSummaryReport(results, reportDir);
    }

    /**
     * Generate validation report with detailed statistics
     */
    async generateValidationReport(results, reportDir) {
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet('Validation Results');

        // Add validation statistics
        sheet.addTable({
            name: 'ValidationStats',
            ref: 'A1',
            headerRow: true,
            totalsRow: true,
            columns: [
                { name: 'Sheet', totalsRowLabel: 'Total:' },
                { name: 'Total Records', totalsRowFunction: 'sum' },
                { name: 'Valid Records', totalsRowFunction: 'sum' },
                { name: 'Invalid Records', totalsRowFunction: 'sum' },
                { name: 'Success Rate', totalsRowFunction: 'average' }
            ],
            rows: this.generateValidationStats(results)
        });

        // Add error details
        if (results.errors && results.errors.length > 0) {
            const errorSheet = workbook.addWorksheet('Error Details');
            this.addErrorDetails(errorSheet, results.errors);
        }

        await workbook.xlsx.writeFile(path.join(reportDir, 'validation-report.xlsx'));
    }

    /**
     * Generate performance metrics report with charts
     */
    async generatePerformanceReport(results, reportDir) {
        const metrics = results.performanceMetrics || {};
        const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Performance Report</title>
                <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
                <style>
                    .chart-container { width: 600px; height: 400px; margin: 20px; }
                    .metric-card { 
                        padding: 15px;
                        margin: 10px;
                        border-radius: 8px;
                        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                    }
                </style>
            </head>
            <body>
                <h1>Performance Metrics</h1>
                <div class="metrics-grid">
                    ${this.generateMetricCards(metrics)}
                </div>
                <div class="chart-container">
                    <canvas id="performanceChart"></canvas>
                </div>
                <script>
                    ${this.generateChartScript(metrics)}
                </script>
            </body>
            </html>
        `;

        await fs.writeFile(
            path.join(reportDir, 'performance-report.html'),
            htmlContent
        );
    }

    /**
     * Generate AI healing report
     */
    async generateHealingReport(results, reportDir) {
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet('AI Healing Results');

        // Add healing statistics
        sheet.addTable({
            name: 'HealingStats',
            ref: 'A1',
            headerRow: true,
            columns: [
                { name: 'Sheet Name' },
                { name: 'Original Value' },
                { name: 'Healed Value' },
                { name: 'Confidence Score' },
                { name: 'Healing Type' }
            ],
            rows: this.generateHealingStats(results.healingApplied || [])
        });

        await workbook.xlsx.writeFile(path.join(reportDir, 'healing-report.xlsx'));
    }

    /**
     * Generate data quality report
     */
    async generateDataQualityReport(results, reportDir) {
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet('Data Quality Metrics');

        // Add data quality metrics
        const metrics = this.calculateDataQualityMetrics(results);
        sheet.addTable({
            name: 'QualityMetrics',
            ref: 'A1',
            headerRow: true,
            columns: [
                { name: 'Metric' },
                { name: 'Score' },
                { name: 'Details' }
            ],
            rows: Object.entries(metrics).map(([metric, { score, details }]) => [
                metric, score, details
            ])
        });

        await workbook.xlsx.writeFile(path.join(reportDir, 'data-quality-report.xlsx'));
    }

    /**
     * Calculate data quality metrics
     */
    calculateDataQualityMetrics(results) {
        return {
            completeness: this.calculateCompleteness(results),
            accuracy: this.calculateAccuracy(results),
            consistency: this.calculateConsistency(results),
            timeliness: this.calculateTimeliness(results)
        };
    }

    /**
     * Calculate data completeness score
     */
    calculateCompleteness(results) {
        const totalFields = results.totalFields || 0;
        const missingFields = results.missingFields || 0;
        const score = totalFields ? ((totalFields - missingFields) / totalFields) * 100 : 100;

        return {
            score: score.toFixed(2),
            details: `${missingFields} missing fields out of ${totalFields} total fields`
        };
    }

    /**
     * Calculate data accuracy score
     */
    calculateAccuracy(results) {
        const validations = results.validations || [];
        const totalValidations = validations.length;
        const passedValidations = validations.filter(v => v.passed).length;
        const score = totalValidations ? (passedValidations / totalValidations) * 100 : 100;

        return {
            score: score.toFixed(2),
            details: `${passedValidations} correct values out of ${totalValidations} validated fields`
        };
    }

    /**
     * Calculate data consistency score
     */
    calculateConsistency(results) {
        const inconsistencies = results.inconsistencies || [];
        const totalRecords = results.totalRecords || 1;
        const score = 100 - (inconsistencies.length / totalRecords) * 100;

        return {
            score: score.toFixed(2),
            details: `${inconsistencies.length} inconsistencies found across ${totalRecords} records`
        };
    }

    /**
     * Calculate data timeliness score
     */
    calculateTimeliness(results) {
        const timestamps = results.timestamps || [];
        if (timestamps.length === 0) return { score: 100, details: 'No temporal data available' };

        const delays = timestamps.map(t => t.processedAt - t.receivedAt);
        const avgDelay = delays.reduce((a, b) => a + b, 0) / delays.length;
        const score = Math.max(0, 100 - (avgDelay / 1000)); // Penalty for each second of delay

        return {
            score: score.toFixed(2),
            details: `Average processing delay: ${(avgDelay / 1000).toFixed(2)} seconds`
        };
    }

    /**
     * Generate summary report
     */
    async generateSummaryReport(results, reportDir) {
        const summary = {
            timestamp: new Date().toISOString(),
            overview: {
                totalRecords: results.totalRecords,
                processedRecords: results.processedRecords,
                successRate: (results.successRate * 100).toFixed(2) + '%',
                processingTime: results.processingTime + 'ms'
            },
            validation: {
                totalErrors: results.errors.length,
                errorRate: (results.errors.length / results.totalRecords * 100).toFixed(2) + '%',
                criticalErrors: results.errors.filter(e => e.severity === 'critical').length
            },
            healing: {
                totalHealed: results.healingApplied.length,
                successfulHealing: results.healingApplied.filter(h => h.success).length,
                healingRate: (results.healingApplied.filter(h => h.success).length / 
                            results.healingApplied.length * 100).toFixed(2) + '%'
            },
            performance: {
                averageRowProcessingTime: results.performanceMetrics.avgRowProcessingTime + 'ms',
                peakMemoryUsage: (results.performanceMetrics.peakMemoryUsage / 1024 / 1024).toFixed(2) + 'MB',
                totalProcessingTime: (results.performanceMetrics.totalTime / 1000).toFixed(2) + 's'
            }
        };

        await fs.writeFile(
            path.join(reportDir, 'summary-report.json'),
            JSON.stringify(summary, null, 2)
        );

        return reportDir;
    }
}

module.exports = new ExcelReportManager();
