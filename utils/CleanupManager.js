import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { rimraf } from 'rimraf';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class CleanupManager {
    constructor() {
        this.reportsPath = path.join(process.cwd(), 'reports');
        this.downloadPath = path.join(process.cwd(), 'downloads');
        this.screenshotsPath = path.join(process.cwd(), 'reports', 'screenshots');
    }

    /**
     * Clean up all test artifacts
     */
    async cleanupTestArtifacts() {
        console.log('Starting cleanup process...');
        
        try {
            // Create directories if they don't exist
            await fs.mkdir(this.reportsPath, { recursive: true });
            await fs.mkdir(this.downloadPath, { recursive: true });
            await fs.mkdir(this.screenshotsPath, { recursive: true });
            await fs.mkdir(path.join(this.reportsPath, 'logs'), { recursive: true });
            
            // Clean allure results directory
            await this.cleanDirectory(path.join(process.cwd(), 'allure-results'));
            
            console.log('Cleanup completed successfully');
        } catch (error) {
            console.error('Error during cleanup:', error);
            throw error;
        }
    }

    /**
     * Clean specific directory
     * @param {string} dirPath - Directory path to clean
     */
    async cleanDirectory(dirPath) {
        try {
            await fs.access(dirPath);
            await fs.rm(dirPath, { recursive: true, force: true });
            await fs.mkdir(dirPath, { recursive: true });
            console.log(`Cleaned and recreated directory: ${dirPath}`);
        } catch (error) {
            if (error.code === 'ENOENT') {
                await fs.mkdir(dirPath, { recursive: true });
                console.log(`Created directory: ${dirPath}`);
            } else {
                throw error;
            }
        }
    }

    /**
     * Clean memory cache
     */
    cleanMemoryCache() {
        if (global.gc) {
            global.gc();
            console.log('Garbage collection triggered');
        }
    }
}

export { CleanupManager };
export default new CleanupManager();
