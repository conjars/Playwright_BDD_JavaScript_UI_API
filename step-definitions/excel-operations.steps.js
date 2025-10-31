import { Given, When, Then } from '@cucumber/cucumber';
import { ExcelOperationsPage } from '../page-objects/excel-operations.page.js';

let excelPage;
let workflowResults;


When('I initiate the Excel workflow with link {string}', async function (exportLink) {
    // Example data modifier function
    const dataModifier = (excelData) => {
        // Modify data as needed
        const modifiedData = { ...excelData };
        for (const sheet in modifiedData) {
            modifiedData[sheet].data = modifiedData[sheet].data.map(row => ({
                ...row,
                // Add your modifications here
                status: row.status === 'Pending' ? 'Approved' : row.status
            }));
        }
        return modifiedData;
    };

    // Options for the workflow
    const options = {
        selectors: {
            // Define your UI selectors here
            status: '.status-cell',
            name: '.name-cell'
        },
        validation: {
            required: ['status', 'name'],
            numeric: ['amount']
        }
    };

    // Execute the complete workflow
    workflowResults = await excelPage.completeExcelWorkflow(
        exportLink,
        'Import Excel',
        dataModifier,
        options
    );
});

Then('the Excel workflow should complete successfully', async function () {
    const { exportSuccess, modificationSuccess, importSuccess, uiVerificationSuccess } = workflowResults;
    
    if (!exportSuccess) throw new Error('Export failed');
    if (!modificationSuccess) throw new Error('Modification failed');
    if (!importSuccess) throw new Error('Import failed');
    if (!uiVerificationSuccess) throw new Error('UI verification failed');
});

Then('the workflow data should be consistent between UI and Excel', async function () {
    const { differences } = workflowResults;
    
    if (Object.keys(differences || {}).length > 0) {
        console.log('Differences found:', JSON.stringify(differences, null, 2));
        throw new Error('Data inconsistencies found between UI and Excel');
    }
});

Then('AI healing should be applied where necessary', async function () {
    const { healingApplied } = workflowResults;
    
    console.log('AI Healing Results:', JSON.stringify(healingApplied, null, 2));
    
    // Log healing statistics
    if (healingApplied.length > 0) {
        console.log(`AI healing applied to ${healingApplied.length} fields`);
    }
});
