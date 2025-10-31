import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
import os from 'os';

class EnhancedCleanup {
    constructor() {
        this.cleanupTasks = [];
        this.memoryThresholds = {
            warning: 0.8, // 80% memory usage
            critical: 0.9 // 90% memory usage
        };
    }

    /**
     * Register a cleanup task
     * @param {Function} task - Cleanup task function
     * @param {string} description - Task description
     */
    registerCleanupTask(task, description) {
        this.cleanupTasks.push({ task, description });
    }

    /**
     * Execute all cleanup tasks
     */
    async executeCleanup() {
        console.log('Starting enhanced cleanup process...');
        const results = [];

        for (const { task, description } of this.cleanupTasks) {
            try {
                await task();
                results.push({ description, status: 'success' });
            } catch (error) {
                results.push({ description, status: 'failed', error: error.message });
            }
        }

        await this.saveCleanupReport(results);
        return results;
    }

    /**
     * Monitor and manage system resources
     */
    async monitorResources() {
        const memoryUsage = process.memoryUsage();
        const totalMemory = os.totalmem();
        const usedMemory = memoryUsage.heapUsed;
        const memoryPercentage = usedMemory / totalMemory;

        if (memoryPercentage > this.memoryThresholds.critical) {
            console.warn('Critical memory usage detected! Forcing garbage collection...');
            if (global.gc) {
                global.gc();
            }
            await this.cleanupTempFiles();
        } else if (memoryPercentage > this.memoryThresholds.warning) {
            console.warn('High memory usage warning');
        }

        return {
            memoryUsage: memoryPercentage,
            heapUsed: usedMemory,
            totalMemory
        };
    }

    /**
     * Clean temporary files
     */
    async cleanupTempFiles() {
        const tempDir = os.tmpdir();
        const files = await fs.readdir(tempDir);
        
        for (const file of files) {
            if (file.startsWith('playwright-')) {
                try {
                    await fs.unlink(path.join(tempDir, file));
                } catch (error) {
                    console.warn(`Failed to delete temp file: ${file}`, error);
                }
            }
        }
    }

    /**
     * Clean downloaded files
     */
    async cleanupDownloads() {
        const downloadsPath = path.join(process.cwd(), 'downloads');
        await this.cleanDirectory(downloadsPath, ['.xlsx', '.csv', '.pdf']);
    }

    /**
     * Clean report files
     */
    async cleanupReports() {
        const reportsPath = path.join(process.cwd(), 'reports');
        await this.cleanDirectory(reportsPath, ['.html', '.json', '.png']);
    }

    /**
     * Clean specific directory
     */
    async cleanDirectory(dirPath, extensions = []) {
        try {
            const files = await fs.readdir(dirPath);
            
            for (const file of files) {
                if (extensions.length === 0 || extensions.some(ext => file.endsWith(ext))) {
                    await fs.unlink(path.join(dirPath, file));
                }
            }
        } catch (error) {
            if (error.code === 'ENOENT') {
                await fs.mkdir(dirPath, { recursive: true });
            } else {
                throw error;
            }
        }
    }

    /**
     * Save cleanup report
     */
    async saveCleanupReport(results) {
        const report = {
            timestamp: new Date().toISOString(),
            results,
            systemInfo: {
                platform: process.platform,
                memory: await this.monitorResources(),
                nodeVersion: process.version
            }
        };

        const reportPath = path.join(process.cwd(), 'reports', 'cleanup-report.json');
        await fs.writeFile(reportPath, JSON.stringify(report, null, 2));
    }

    /**
     * Clean browser data
     */
    async cleanupBrowserData(context) {
        if (context) {
            await context.clearCookies();
            await context.clearPermissions();
            const pages = context.pages();
            for (const page of pages) {
                await page.evaluate(() => {
                    localStorage.clear();
                    sessionStorage.clear();
                    indexedDB.deleteDatabase('playwright-test-db');
                });
            }
        }
    }

    /**
     * Clean test artifacts
     */
    async cleanupTestArtifacts() {
        // Register all cleanup tasks
        this.registerCleanupTask(
            () => this.cleanupDownloads(),
            'Cleanup downloads'
        );
        this.registerCleanupTask(
            () => this.cleanupReports(),
            'Cleanup reports'
        );
        this.registerCleanupTask(
            () => this.cleanupTempFiles(),
            'Cleanup temporary files'
        );
        this.registerCleanupTask(
            () => this.monitorResources(),
            'Monitor system resources'
        );

        // Execute all tasks
        const results = await this.executeCleanup();
        
        // Log results
        console.log('Cleanup Results:', 
            results.map(r => `${r.description}: ${r.status}`).join('\n')
        );
    }
}

module.exports = new EnhancedCleanup();
