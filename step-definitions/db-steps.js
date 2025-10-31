import { Given, When, Then, After } from '@cucumber/cucumber';
import { OracleDBManager } from '../utils/OracleDBManager.js';
import { expect } from 'chai';

const dbManager = new OracleDBManager();

Given('I connect to the Oracle database', async function () {
    await dbManager.initialize();
});

When('I execute query {string}', async function (query) {
    this.lastQueryResult = await dbManager.executeQuery(query);
});

When('I execute query {string} with parameters:', async function (query, dataTable) {
    const params = dataTable.hashes()[0];
    this.lastQueryResult = await dbManager.executeQuery(query, params);
});

When('I execute stored procedure {string}', async function (procedureName) {
    this.lastProcedureResult = await dbManager.executeStoredProcedure(procedureName);
});

When('I execute stored procedure {string} with parameters:', async function (procedureName, dataTable) {
    const params = dataTable.hashes()[0];
    this.lastProcedureResult = await dbManager.executeStoredProcedure(procedureName, params);
});

Then('query should return {int} rows', function (rowCount) {
    expect(this.lastQueryResult.rows.length).to.equal(rowCount);
});

Then('query result should contain:', function (dataTable) {
    const expectedData = dataTable.hashes();
    const actualData = this.lastQueryResult.rows.map(row => {
        const rowObj = {};
        this.lastQueryResult.metaData.forEach((meta, index) => {
            rowObj[meta.name.toLowerCase()] = row[index];
        });
        return rowObj;
    });

    expectedData.forEach(expected => {
        const found = actualData.some(actual => {
            return Object.keys(expected).every(key => {
                return actual[key.toLowerCase()] == expected[key]; // Using == for type coercion
            });
        });
        expect(found).to.be.true;
    });
});

After(async function () {
    await dbManager.close();
    await dbManager.closePool();
});
