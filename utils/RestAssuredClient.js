import axios from 'axios';
import { expect } from 'chai';
import config from '../config/ConfigManager.js';

class RestAssuredClient {
    constructor(baseURL = '') {
        this.baseURL = baseURL || config.getApiBaseUrl();
        this.requestConfig = {
            headers: { ...config.getApiHeaders() },
            params: {},
            data: null
        };
        this.response = null;
    }

    given() {
        return this;
    }

    baseUri(uri) {
        this.baseURL = uri;
        return this;
    }

    header(name, value) {
        this.requestConfig.headers[name] = value;
        return this;
    }

    headers(headerObj) {
        this.requestConfig.headers = { ...this.requestConfig.headers, ...headerObj };
        return this;
    }

    param(name, value) {
        this.requestConfig.params[name] = value;
        return this;
    }

    body(data) {
        this.requestConfig.data = data;
        return this;
    }

    async when() {
        return this;
    }

    async get(path) {
        try {
            this.response = await axios.get(`${this.baseURL}${path}`, this.requestConfig);
            return this;
        } catch (error) {
            this.response = error.response;
            return this;
        }
    }

    async post(path) {
        try {
            this.response = await axios.post(`${this.baseURL}${path}`, this.requestConfig.data, this.requestConfig);
            return this;
        } catch (error) {
            this.response = error.response;
            return this;
        }
    }

    async put(path) {
        try {
            this.response = await axios.put(`${this.baseURL}${path}`, this.requestConfig.data, this.requestConfig);
            return this;
        } catch (error) {
            this.response = error.response;
            return this;
        }
    }

    async delete(path) {
        try {
            this.response = await axios.delete(`${this.baseURL}${path}`, this.requestConfig);
            return this;
        } catch (error) {
            this.response = error.response;
            return this;
        }
    }

    then() {
        return this;
    }

    statusCode(expectedStatus) {
        expect(this.response.status).to.equal(expectedStatus);
        return this;
    }

    body(jsonPath, expectedValue) {
        const getValue = (obj, path) => {
            return path.split('.').reduce((acc, part) => acc && acc[part], obj);
        };
        
        const actualValue = getValue(this.response.data, jsonPath);
        expect(actualValue).to.equal(expectedValue);
        return this;
    }

    hasHeader(header) {
        expect(this.response.headers).to.have.property(header.toLowerCase());
        return this;
    }

    contentType(type) {
        expect(this.response.headers['content-type']).to.include(type);
        return this;
    }

    extract() {
        return {
            response: this.response,
            body: this.response.data,
            headers: this.response.headers,
            statusCode: this.response.status
        };
    }
}

export { RestAssuredClient };
