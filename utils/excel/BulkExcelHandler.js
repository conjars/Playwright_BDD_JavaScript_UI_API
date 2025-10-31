import XLSX from 'xlsx';
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class BulkExcelHandler {
    constructor() {
        this.chunkSize = 500; // Process 500 rows at a time
        this.maxWorkers = 4;  // Use 4 worker threads for parallel processing
    }

    /**
     * Process large Excel file in chunks with parallel processing
     * @param {string} filePath - Path to Excel file
     * @param {Object} options - Processing options
     * @returns {Promise<Object>} - Processed data
     */
    async processLargeExcel(filePath, options = {}) {
        console.log(`Processing large Excel file: ${filePath}`);
        const startTime = Date.now();

        const workbook = XLSX.readFile(filePath, {
            cellDates: true,
            cellNF: false,
            cellText: false
        });

        const results = {};
        const processingPromises = [];

        for (const sheetName of workbook.SheetNames) {
            const sheet = workbook.Sheets[sheetName];
            const data = XLSX.utils.sheet_to_json(sheet, { header: 1 });
            
            if (data.length <= 1) continue; // Skip empty sheets or headers-only

            const headers = data[0];
            const rows = data.slice(1);
            
            // Split data into chunks for parallel processing
            const chunks = this.splitIntoChunks(rows, this.chunkSize);
            
            console.log(`Sheet "${sheetName}": Processing ${rows.length} rows in ${chunks.length} chunks`);
            
            // Process chunks in parallel using worker threads
            const sheetPromise = this.processChunksInParallel(chunks, headers, sheetName, options);
            processingPromises.push(sheetPromise);
        }

        // Wait for all sheets to be processed
        const processedSheets = await Promise.all(processingPromises);
        
        // Combine results
        processedSheets.forEach(({ sheetName, data }) => {
            results[sheetName] = data;
        });

        const totalTime = (Date.now() - startTime) / 1000;
        console.log(`Excel processing completed in ${totalTime.toFixed(2)} seconds`);

        return results;
    }

    /**
     * Split array into chunks
     * @param {Array} array - Array to split
     * @param {number} size - Chunk size
     * @returns {Array} - Array of chunks
     */
    splitIntoChunks(array, size) {
        const chunks = [];
        for (let i = 0; i < array.length; i += size) {
            chunks.push(array.slice(i, i + size));
        }
        return chunks;
    }

    /**
     * Process chunks in parallel using worker threads
     * @param {Array} chunks - Data chunks
     * @param {Array} headers - Column headers
     * @param {string} sheetName - Sheet name
     * @param {Object} options - Processing options
     * @returns {Promise<Object>} - Processed sheet data
     */
    async processChunksInParallel(chunks, headers, sheetName, options) {
        const workers = new Set();
        const results = [];
        let currentChunk = 0;

        return new Promise((resolve) => {
            const processNextChunk = async () => {
                if (currentChunk >= chunks.length) {
                    if (workers.size === 0) {
                        // All chunks processed, combine results
                        const combinedData = this.combineChunkResults(results, headers);
                        resolve({ sheetName, data: combinedData });
                    }
                    return;
                }

                const worker = new Worker(path.join(__dirname, 'excel-worker.js'), {
                    workerData: {
                        chunk: chunks[currentChunk],
                        headers,
                        options,
                        chunkIndex: currentChunk
                    }
                });

                workers.add(worker);
                currentChunk++;

                worker.on('message', (result) => {
                    results.push(result);
                    workers.delete(worker);
                    processNextChunk();
                });

                worker.on('error', (error) => {
                    console.error(`Worker error processing chunk ${currentChunk}:`, error);
                    workers.delete(worker);
                    processNextChunk();
                });
            };

            // Start initial workers
            for (let i = 0; i < Math.min(this.maxWorkers, chunks.length); i++) {
                processNextChunk();
            }
        });
    }

    /**
     * Combine processed chunk results
     * @param {Array} results - Chunk results
     * @param {Array} headers - Column headers
     * @returns {Object} - Combined data
     */
    combineChunkResults(results, headers) {
        // Sort results by chunk index
        results.sort((a, b) => a.chunkIndex - b.chunkIndex);

        return {
            headers,
            data: results.flatMap(result => result.data)
        };
    }

    /**
     * Validate and clean data in parallel
     * @param {Object} data - Data to validate
     * @param {Object} rules - Validation rules
     * @returns {Promise<Object>} - Validation results
     */
    async validateAndCleanParallel(data, rules) {
        const validationPromises = [];

        for (const sheetName in data) {
            if (rules[sheetName]) {
                const chunks = this.splitIntoChunks(data[sheetName].data, this.chunkSize);
                
                chunks.forEach((chunk, index) => {
                    validationPromises.push(
                        this.validateChunk(chunk, rules[sheetName], sheetName, index)
                    );
                });
            }
        }

        const validationResults = await Promise.all(validationPromises);
        return this.combineValidationResults(validationResults);
    }

    /**
     * Validate a chunk of data
     * @param {Array} chunk - Data chunk
     * @param {Object} rules - Validation rules
     * @param {string} sheetName - Sheet name
     * @param {number} chunkIndex - Chunk index
     * @returns {Promise<Object>} - Validation results
     */
    async validateChunk(chunk, rules, sheetName, chunkIndex) {
        return new Promise((resolve) => {
            const worker = new Worker(path.join(__dirname, 'validation-worker.js'), {
                workerData: { chunk, rules, sheetName, chunkIndex }
            });

            worker.on('message', resolve);
            worker.on('error', (error) => {
                console.error(`Validation worker error:`, error);
                resolve({ chunkIndex, errors: [], data: chunk });
            });
        });
    }

    /**
     * Combine validation results
     * @param {Array} results - Validation results
     * @returns {Object} - Combined results
     */
    combineValidationResults(results) {
        results.sort((a, b) => a.chunkIndex - b.chunkIndex);
        
        return {
            errors: results.flatMap(r => r.errors),
            data: results.flatMap(r => r.data)
        };
    }
}

module.exports = new BulkExcelHandler();
