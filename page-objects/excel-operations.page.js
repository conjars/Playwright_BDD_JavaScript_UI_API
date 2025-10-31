import { expect } from '@playwright/test';
import ExcelManager from '../utils/excel/ExcelManager.js';
import SmartColumnMapper from '../utils/excel/SmartColumnMapper.js';

class ExcelOperationsPage {
    constructor(page) {
        this.page = page;
        this.excelManager = ExcelManager;
        this.columnMapper = SmartColumnMapper;
    }

    /**
     * Smart locator function that uses AI to find elements
     * @param {string} linkText - Text or identifier to find the element
     * @returns {Promise<ElementHandle>} - The found element
     */
    async smartLocator(linkText) {
        // Array of possible locator strategies
        const strategies = [
            // Exact text match
            `text="${linkText}"`,
            // Partial text match
            `text="${linkText}"i`,
            // Button with text
            `button:has-text("${linkText}")`,
            // Link with text
            `a:has-text("${linkText}")`,
            // Element with title
            `[title="${linkText}"]`,
            // Element with aria-label
            `[aria-label="${linkText}"]`,
            // Element with name
            `[name="${linkText}"]`,
            // Data-testid attribute
            `[data-testid="${linkText}"]`,
            // Role with name
            `role=button[name="${linkText}"]`
        ];

        // Try each strategy until we find the element
        for (const strategy of strategies) {
            const element = await this.page.locator(strategy).first();
            if (await element.count() > 0) {
                return element;
            }
        }

        throw new Error(`Could not find element with text: ${linkText}`);
    }

    /**
     * Complete Excel workflow with AI assistance
     * @param {string} exportLinkText - Text of export link/button
     * @param {string} importLinkText - Text of import link/button
     * @param {Function} dataModifier - Function to modify Excel data
     * @param {Object} options - Additional options
     * @returns {Promise<Object>} - Comparison results
     */
    async completeExcelWorkflow(exportLinkText, importLinkText, dataModifier, options = {}) {
        try {
            const workflowResults = {
                exportSuccess: false,
                modificationSuccess: false,
                importSuccess: false,
                uiVerificationSuccess: false,
                differences: null,
                healingApplied: [],
                errors: []
            };

            // 1. Export Phase
            console.log('🚀 Starting Excel Export phase...');
            const exportedFilePath = await this.handleExport(exportLinkText);
            workflowResults.exportSuccess = true;
            workflowResults.exportedFilePath = exportedFilePath;

            // 2. Modification Phase
            console.log('🔄 Starting Data Modification phase...');
            const { modifiedData, modifiedFilePath } = await this.handleModification(
                exportedFilePath,
                dataModifier,
                options
            );
            workflowResults.modificationSuccess = true;
            workflowResults.modifiedFilePath = modifiedFilePath;

            // 3. Import Phase
            console.log('📥 Starting Excel Import phase...');
            await this.handleImport(importLinkText, modifiedFilePath);
            workflowResults.importSuccess = true;

            // 4. Verification Phase
            console.log('✅ Starting Data Verification phase...');
            const verificationResult = await this.handleVerification(modifiedData, options);
            workflowResults.differences = verificationResult.differences;
            workflowResults.healingApplied = verificationResult.healingApplied;
            workflowResults.uiVerificationSuccess = verificationResult.success;

            return workflowResults;

        } catch (error) {
            console.error('❌ Error in Excel workflow:', error);
            throw error;
        }
    }

    /**
     * Handle Excel export process
     * @param {string} exportLinkText - Text of export link/button
     * @returns {Promise<string>} - Path to exported file
     */
    async handleExport(exportLinkText) {
        const exportButton = await this.smartLocator(exportLinkText);
        
        // Start waiting for download before clicking
        const downloadPromise = this.excelManager.waitForDownload(/\.xlsx$/);
        
        // Click export button
        await exportButton.click();
        
        // Wait for download to complete
        const filePath = await downloadPromise;
        console.log(`📊 Excel file exported to: ${filePath}`);
        
        return filePath;
    }

    /**
     * Handle Excel data modification
     * @param {string} filePath - Path to Excel file
     * @param {Function} dataModifier - Function to modify data
     * @param {Object} options - Additional options
     * @returns {Promise<Object>} - Modified data and file path
     */
    async handleModification(filePath, dataModifier, options) {
        // Read Excel with AI healing
        const excelData = await this.excelManager.readExcelWithHealing(filePath);
        
        // Apply user's modifications
        const modifiedData = await dataModifier(excelData);
        
        // Save modified data to new file
        const modifiedFilePath = filePath.replace('.xlsx', '_modified.xlsx');
        await this.excelManager.writeExcelFile(modifiedFilePath, modifiedData);
        
        return { modifiedData, modifiedFilePath };
    }

    /**
     * Handle Excel import process
     * @param {string} importLinkText - Text of import link/button
     * @param {string} filePath - Path to modified Excel file
     */
    async handleImport(importLinkText, filePath) {
        const importButton = await this.smartLocator(importLinkText);
        
        // Setup file input
        await this.page.setInputFiles('input[type="file"]', filePath);
        
        // Click import button
        await importButton.click();
        
        // Wait for import to complete (look for success message or updated UI)
        await this.page.waitForLoadState('networkidle');
    }

    /**
     * Handle data verification between UI and Excel
     * @param {Object} excelData - Modified Excel data
     * @param {Object} options - Additional options
     * @returns {Promise<Object>} - Verification results
     */
    async handleVerification(excelData, options) {
        const result = {
            success: false,
            differences: null,
            healingApplied: []
        };

        // Extract UI data based on options.selectors or default strategy
        const uiData = await this.extractUIData(options.selectors);
        
        // Compare data with AI healing
        const differences = this.excelManager.compareData(excelData, uiData);
        
        // Apply AI healing if differences found
        if (Object.keys(differences).length > 0) {
            const healedDifferences = await this.applyAIHealing(differences);
            result.differences = healedDifferences;
            result.success = Object.keys(healedDifferences).length === 0;
        } else {
            result.success = true;
        }

        return result;
    }

    /**
     * Extract data from UI elements
     * @param {Object} selectors - Mapping of data fields to selectors
     * @returns {Promise<Object>} - UI data
     */
    async extractUIData(selectors = {}) {
        const uiData = {};
        
        for (const [field, selector] of Object.entries(selectors)) {
            const element = await this.page.locator(selector);
            const text = await element.textContent();
            uiData[field] = text.trim();
        }
        
        return uiData;
    }

    /**
     * Apply AI healing to differences
     * @param {Object} differences - Found differences
     * @returns {Promise<Object>} - Healed differences
     */
    async applyAIHealing(differences) {
        const healedDifferences = { ...differences };

        for (const [sheet, diffs] of Object.entries(differences)) {
            for (const diff of diffs) {
                for (const [field, values] of Object.entries(diff.differences)) {
                    // Try to heal the difference using smart mapping
                    const healed = await this.columnMapper.findBestMatch(field);
                    if (healed !== field) {
                        // Update the mapping for future use
                        this.columnMapper.learnMapping(field, healed);
                        
                        // Remove healed difference
                        delete diff.differences[field];
                        
                        // Add to healing report
                        healedDifferences.healingApplied.push({
                            original: field,
                            healed,
                            sheet,
                            row: diff.rowIndex
                        });
                    }
                }
            }
        }

        return healedDifferences;
    }
}

export { ExcelOperationsPage };
