import ExcelOperationsPage from '../page-objects/excel-operations.page.js';
import ExcelReportManager from '../utils/excel/ExcelReportManager.js';
import DataScenarioHandler from '../utils/excel/DataScenarioHandler.js';
import BulkExcelHandler from '../utils/excel/BulkExcelHandler.js';

async function complexDataScenarioExample() {
    const excelPage = new ExcelOperationsPage(page);
    const startTime = Date.now();

    try {
        // 1. Define multiple data scenarios
        const scenarios = {
            'EmployeeData': 'hr',
            'FinancialRecords': 'financial',
            'InventorySheet': 'inventory',
            'CustomerInfo': 'customer'
        };

        // 2. Process the Excel workflow
        const results = await excelPage.completeExcelWorkflow(
            'Export Complete Data',
            'Import Updated Data',
            async (data) => {
                const processedData = {};
                const validationResults = {};
                
                // Process each sheet with its corresponding scenario
                for (const [sheetName, scenarioType] of Object.entries(scenarios)) {
                    if (data[sheetName]) {
                        console.log(`Processing ${sheetName} with ${scenarioType} scenario...`);
                        
                        // Get scenario configuration
                        const scenario = DataScenarioHandler.getScenario(scenarioType);
                        
                        // Transform data
                        const transformedData = await BulkExcelHandler.processLargeExcel(
                            data[sheetName],
                            {
                                transform: scenario.transformations,
                                validate: scenario.validations,
                                chunkSize: 500
                            }
                        );
                        
                        // Validate transformed data
                        const validation = DataScenarioHandler.validateScenario(
                            transformedData,
                            scenarioType
                        );
                        
                        processedData[sheetName] = transformedData;
                        validationResults[sheetName] = validation;
                    }
                }

                // Record processing metrics
                const metrics = {
                    totalTime: Date.now() - startTime,
                    processedSheets: Object.keys(processedData).length,
                    totalRecords: Object.values(processedData)
                        .reduce((sum, sheet) => sum + sheet.length, 0),
                    validationErrors: Object.values(validationResults)
                        .reduce((sum, result) => sum + result.errors.length, 0)
                };

                return {
                    data: processedData,
                    validation: validationResults,
                    metrics
                };
            },
            {
                // Progress tracking
                onProgress: (progress) => {
                    console.log(`Overall progress: ${progress}%`);
                },
                // Validation options
                validation: {
                    stopOnError: false,
                    errorReport: 'detailed'
                }
            }
        );

        // 3. Generate comprehensive reports
        const reportPath = await ExcelReportManager.generateReport({
            ...results,
            scenarios,
            processingTime: Date.now() - startTime
        });

        console.log(`Reports generated at: ${reportPath}`);
        
        // Return detailed results
        return {
            success: results.success,
            processedRecords: results.metrics.totalRecords,
            validationErrors: results.metrics.validationErrors,
            processingTime: Date.now() - startTime,
            reportPath
        };

    } catch (error) {
        console.error('Error in complex data scenario:', error);
        throw error;
    }
}

// Example usage in a test
async function runComplexScenario() {
    try {
        const results = await complexDataScenarioExample();
        
        console.log('Processing Summary:');
        console.log(`- Processed Records: ${results.processedRecords}`);
        console.log(`- Processing Time: ${results.processingTime}ms`);
        console.log(`- Validation Errors: ${results.validationErrors}`);
        console.log(`- Reports Location: ${results.reportPath}`);
        
        if (!results.success) {
            console.error('Some data processing failed. Check reports for details.');
        }
        
    } catch (error) {
        console.error('Scenario execution failed:', error);
    }
}

module.exports = { complexDataScenarioExample, runComplexScenario };
