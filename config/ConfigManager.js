import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class ConfigManager {
    constructor() {
        this.environment = process.env.ENV || 'qa';
        this.loadConfigs();
    }

    loadConfigs() {
        // Load main configuration
        const configPath = path.join(process.cwd(), 'config', 'config.json');
        this.config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
        this.browser = process.env.BROWSER || this.config.defaultBrowser;

        // Load API configuration
        const apiConfigPath = path.join(process.cwd(), 'config', 'api.config.json');
        this.apiConfig = JSON.parse(fs.readFileSync(apiConfigPath, 'utf-8'))[this.environment];

        // Load DB configuration
        const dbConfigPath = path.join(process.cwd(), 'config', 'db.config.json');
        this.dbConfig = JSON.parse(fs.readFileSync(dbConfigPath, 'utf-8'))[this.environment];
    }

    getBrowserConfig() {
        const browserConfig = this.config.browsers[this.browser];
        if (!browserConfig) {
            throw new Error(`Browser configuration not found for: ${this.browser}`);
        }
        return browserConfig;
    }

    // API Configuration Methods
    getApiConfig() {
        return this.apiConfig;
    }

    getApiBaseUrl() {
        return this.apiConfig.baseUrl;
    }

    getApiEndpoint(name) {
        const endpoint = this.apiConfig.endpoints[name];
        if (!endpoint) {
            throw new Error(`API endpoint not found for: ${name}`);
        }
        return `${this.apiConfig.baseUrl}${endpoint}`;
    }

    getApiHeaders() {
        return this.apiConfig.headers;
    }

    // DB Configuration Methods
    getDbConfig() {
        return this.dbConfig.oracle;
    }

    getDbConnectionConfig() {
        const dbConfig = this.dbConfig.oracle;
        return {
            user: process.env.DB_USER || dbConfig.user,
            password: process.env.DB_PASSWORD || dbConfig.password,
            connectString: process.env.DB_CONNECT_STRING || dbConfig.connectString,
            poolMin: dbConfig.poolMin,
            poolMax: dbConfig.poolMax,
            poolIncrement: dbConfig.poolIncrement,
            poolTimeout: dbConfig.poolTimeout
        };
    }

    // Environment Methods
    getCurrentEnvironment() {
        return this.environment;
    }

    isProduction() {
        return this.environment === 'production';
    }

    // Legacy methods for backward compatibility
    getEnvironmentConfig() {
        const envConfig = this.config.environments[this.environment];
        if (!envConfig) {
            throw new Error(`Environment configuration not found for: ${this.environment}`);
        }
        return envConfig;
    }

    getBaseUrl() {
        return this.getEnvironmentConfig().baseUrl;
    }

    getUserCredentials(userType = 'standard') {
        const credentials = this.getEnvironmentConfig().users[userType];
        if (!credentials) {
            throw new Error(`User credentials not found for type: ${userType}`);
        }
        return credentials;
    }
}

export default new ConfigManager();
