import XLSX from 'xlsx';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class ExcelManager {
    constructor() {
        this.downloadPath = path.join(process.cwd(), 'downloads');
        this.templatePath = path.join(process.cwd(), 'test-data', 'templates');
        this.lastDownloadedFile = null;
        this.expectedHeaders = new Map(); // Store expected headers for each sheet
        this.columnMappings = new Map(); // Store AI-based column mappings
    }

    /**
     * Initialize download directory
     */
    init() {
        if (!fs.existsSync(this.downloadPath)) {
            fs.mkdirSync(this.downloadPath, { recursive: true });
        }
    }

    /**
     * Wait for file download and return file path
     * @param {string} filePattern - File name pattern to wait for
     * @returns {Promise<string>} Downloaded file path
     */
    async waitForDownload(filePattern) {
        const maxWaitTime = 30000; // 30 seconds
        const startTime = Date.now();
        
        while (Date.now() - startTime < maxWaitTime) {
            const files = fs.readdirSync(this.downloadPath);
            const matchedFile = files.find(file => file.match(filePattern));
            
            if (matchedFile) {
                this.lastDownloadedFile = path.join(this.downloadPath, matchedFile);
                return this.lastDownloadedFile;
            }
            
            await new Promise(resolve => setTimeout(resolve, 500));
        }
        
        throw new Error(`File download timeout: ${filePattern}`);
    }

    /**
     * Read Excel file and return data with self-healing
     * @param {string} filePath - Path to Excel file
     * @returns {Object} Workbook data with sheet mappings
     */
    async readExcelWithHealing(filePath) {
        const workbook = XLSX.readFile(filePath);
        const result = {};

        for (const sheetName of workbook.SheetNames) {
            const sheet = workbook.Sheets[sheetName];
            const data = XLSX.utils.sheet_to_json(sheet, { header: 1 });
            
            if (data.length > 0) {
                const headers = data[0];
                const healedHeaders = await this.healHeaders(sheetName, headers);
                
                // Apply healed headers to data
                const healedData = data.slice(1).map(row => {
                    const rowData = {};
                    row.forEach((cell, index) => {
                        if (healedHeaders[index]) {
                            rowData[healedHeaders[index]] = cell;
                        }
                    });
                    return rowData;
                });

                result[sheetName] = {
                    headers: healedHeaders,
                    data: healedData
                };
            }
        }

        return result;
    }

    /**
     * AI-powered header healing
     * @param {string} sheetName - Name of the sheet
     * @param {Array} currentHeaders - Current headers in the sheet
     * @returns {Array} Healed headers
     */
    async healHeaders(sheetName, currentHeaders) {
        const expectedHeaders = this.expectedHeaders.get(sheetName) || [];
        const healedHeaders = [...currentHeaders];

        // Simple healing based on common patterns
        currentHeaders.forEach((header, index) => {
            if (typeof header === 'string') {
                // Remove special characters and normalize spaces
                let normalizedHeader = header.replace(/[^a-zA-Z0-9\s]/g, '').trim();
                
                // Convert to camelCase
                normalizedHeader = normalizedHeader.toLowerCase()
                    .replace(/\s+(.)/g, (match, group) => group.toUpperCase());

                healedHeaders[index] = normalizedHeader;
            }
        });

        // Map similar headers using columnMappings
        const mappings = this.columnMappings.get(sheetName) || new Map();
        healedHeaders.forEach((header, index) => {
            const mappedHeader = mappings.get(header);
            if (mappedHeader) {
                healedHeaders[index] = mappedHeader;
            }
        });

        return healedHeaders;
    }

    /**
     * Compare Excel data with UI data
     * @param {Object} excelData - Data from Excel
     * @param {Object} uiData - Data from UI
     * @returns {Object} Comparison results
     */
    compareData(excelData, uiData) {
        const differences = {};

        for (const sheetName in excelData) {
            const sheetDiff = [];
            const excelRows = excelData[sheetName].data;
            const uiRows = uiData[sheetName] || [];

            excelRows.forEach((excelRow, index) => {
                const uiRow = uiRows[index];
                if (uiRow) {
                    const rowDiff = this.compareRows(excelRow, uiRow);
                    if (Object.keys(rowDiff).length > 0) {
                        sheetDiff.push({
                            rowIndex: index + 1,
                            differences: rowDiff
                        });
                    }
                }
            });

            if (sheetDiff.length > 0) {
                differences[sheetName] = sheetDiff;
            }
        }

        return differences;
    }

    /**
     * Compare individual rows
     * @param {Object} excelRow - Row from Excel
     * @param {Object} uiRow - Row from UI
     * @returns {Object} Differences found
     */
    compareRows(excelRow, uiRow) {
        const differences = {};

        for (const key in excelRow) {
            const excelValue = this.normalizeValue(excelRow[key]);
            const uiValue = this.normalizeValue(uiRow[key]);

            if (excelValue !== uiValue) {
                differences[key] = {
                    excel: excelValue,
                    ui: uiValue
                };
            }
        }

        return differences;
    }

    /**
     * Normalize value for comparison
     * @param {any} value - Value to normalize
     * @returns {string} Normalized value
     */
    normalizeValue(value) {
        if (value === null || value === undefined) {
            return '';
        }
        return String(value).trim().toLowerCase();
    }

    /**
     * Set expected headers for a sheet
     * @param {string} sheetName - Name of the sheet
     * @param {Array} headers - Expected headers
     */
    setExpectedHeaders(sheetName, headers) {
        this.expectedHeaders.set(sheetName, headers);
    }

    /**
     * Add column mapping for AI healing
     * @param {string} sheetName - Name of the sheet
     * @param {string} originalHeader - Original header
     * @param {string} mappedHeader - Mapped header
     */
    addColumnMapping(sheetName, originalHeader, mappedHeader) {
        if (!this.columnMappings.has(sheetName)) {
            this.columnMappings.set(sheetName, new Map());
        }
        this.columnMappings.get(sheetName).set(originalHeader, mappedHeader);
    }
}

const excelManager = new ExcelManager();
export default excelManager;
