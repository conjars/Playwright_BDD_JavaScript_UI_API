import { parentPort, workerData } from 'worker_threads';
import DataTransformer from './DataTransformer.js';

// Process chunk of Excel data
function processChunk() {
    const { chunk, headers, options, chunkIndex } = workerData;
    
    try {
        const processedData = chunk.map(row => {
            const rowData = {};
            headers.forEach((header, index) => {
                rowData[header] = row[index];
            });
            return rowData;
        });

        // Apply transformations if specified
        if (options.transform) {
            processedData.forEach(row => {
                Object.entries(options.transform).forEach(([field, rule]) => {
                    if (row.hasOwnProperty(field)) {
                        row[field] = DataTransformer.applyRule(row[field], rule);
                    }
                });
            });
        }

        parentPort.postMessage({
            chunkIndex,
            data: processedData
        });
    } catch (error) {
        parentPort.postMessage({
            chunkIndex,
            error: error.message,
            data: []
        });
    }
}

processChunk();
