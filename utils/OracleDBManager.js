import oracledb from 'oracledb';
import dotenv from 'dotenv';
import config from '../config/ConfigManager.js';

dotenv.config();

class OracleDBManager {
    constructor() {
        this.connection = null;
        this.pool = null;
    }

    async initialize() {
        if (!this.pool) {
            try {
                this.pool = await oracledb.createPool(config.getDbConnectionConfig());
            } catch (err) {
                console.error('Error creating connection pool:', err);
                throw err;
            }
        }
    }

    async getConnection() {
        if (!this.connection) {
            try {
                this.connection = await this.pool.getConnection();
            } catch (err) {
                console.error('Error getting connection from pool:', err);
                throw err;
            }
        }
        return this.connection;
    }

    async executeQuery(sql, bindParams = [], options = {}) {
        let connection;
        try {
            connection = await this.getConnection();
            const result = await connection.execute(sql, bindParams, options);
            if (!options.autoCommit) {
                await connection.commit();
            }
            return result;
        } catch (err) {
            if (connection && !options.autoCommit) {
                await connection.rollback();
            }
            console.error('Error executing query:', err);
            throw err;
        }
    }

    async executeStoredProcedure(procedureName, bindParams = {}) {
        let connection;
        try {
            connection = await this.getConnection();
            const result = await connection.execute(
                `BEGIN ${procedureName}(:params); END;`,
                { params: bindParams },
                { autoCommit: true }
            );
            return result;
        } catch (err) {
            console.error('Error executing stored procedure:', err);
            throw err;
        }
    }

    async close() {
        if (this.connection) {
            try {
                await this.connection.close();
                this.connection = null;
            } catch (err) {
                console.error('Error closing connection:', err);
                throw err;
            }
        }
    }

    async closePool() {
        if (this.pool) {
            try {
                await this.pool.close(0);
                this.pool = null;
            } catch (err) {
                console.error('Error closing pool:', err);
                throw err;
            }
        }
    }
}

export { OracleDBManager };
