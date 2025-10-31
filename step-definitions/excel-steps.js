import { Given, When, Then } from '@cucumber/cucumber';
import { ExcelManager } from '../page-objects/excel-manager.js';

let excelManager;

Given('I am on the data management page', async function () {
    excelManager = new ExcelManager();
    await excelManager.navigateToDataManagementPage();
});

When('I click on {string} button', async function (buttonText) {
    await excelManager.clickButton(buttonText);
});

Then('the Excel file should be downloaded', async function () {
    await excelManager.verifyFileDownloaded();
});

When('I modify the data in the Excel file', async function (dataTable) {
    await excelManager.modifyExcelData(dataTable);
});

When('I import the modified Excel file', async function () {
    await excelManager.importExcelFile();
});

Then('the UI should reflect the updated values', async function () {
    await excelManager.verifyUIValues();
});

Then('the data should be consistent across all sheets', async function () {
    await excelManager.verifyDataConsistency();
});

Given('I have an Excel file with modified column names', async function (dataTable) {
    await excelManager.prepareExcelWithModifiedColumns(dataTable);
});

When('I import the Excel file with modified headers', async function () {
    await excelManager.importExcelWithModifiedHeaders();
});

Then('the system should automatically map the columns', async function () {
    await excelManager.verifyColumnMapping();
});

Then('the data should be imported correctly', async function () {
    await excelManager.verifyImportedData();
});

Then('I should see the mapping report', async function () {
    await excelManager.verifyMappingReport();
});
