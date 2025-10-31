import { Given, When, Then } from '@cucumber/cucumber';
import { RestAssuredClient } from '../utils/RestAssuredClient.js';
import { expect } from 'chai';

const api = new RestAssuredClient(process.env.API_BASE_URL);

Given('I set base URL to {string}', function (baseUrl) {
    api.baseUri(baseUrl);
});

When('I set header {string} to {string}', function (headerName, headerValue) {
    api.header(headerName, headerValue);
});

When('I send {string} request to {string}', async function (method, path) {
    switch (method.toLowerCase()) {
        case 'get':
            await api.get(path);
            break;
        case 'post':
            await api.post(path);
            break;
        case 'put':
            await api.put(path);
            break;
        case 'delete':
            await api.delete(path);
            break;
        default:
            throw new Error(`Unsupported HTTP method: ${method}`);
    }
});

When('I send {string} request to {string} with body:', async function (method, path, docString) {
    const body = JSON.parse(docString);
    api.body(body);
    await api.when()[method.toLowerCase()](path);
});

Then('response status code should be {int}', function (statusCode) {
    api.statusCode(statusCode);
});

Then('response header {string} should be present', function (headerName) {
    api.hasHeader(headerName);
});

Then('response content type should be {string}', function (contentType) {
    api.contentType(contentType);
});

Then('response body path {string} should be {string}', function (jsonPath, expectedValue) {
    api.body(jsonPath, expectedValue);
});
