import winston from 'winston';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Define log format
const logFormat = winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.colorize(),
    winston.format.printf(({ level, message, timestamp, ...metadata }) => {
        let msg = `${timestamp} [${level}]: ${message}`;
        if (Object.keys(metadata).length > 0) {
            msg += ` ${JSON.stringify(metadata)}`;
        }
        return msg;
    })
);

// Create logger instance
const logger = winston.createLogger({
    level: process.env.LOG_LEVEL || 'info',
    format: logFormat,
    transports: [
        // Console output
        new winston.transports.Console(),
        // File output - all logs
        new winston.transports.File({
            filename: path.join(process.cwd(), 'reports', 'logs', 'test-execution.log'),
            level: 'debug'
        }),
        // File output - error logs
        new winston.transports.File({
            filename: path.join(process.cwd(), 'reports', 'logs', 'error.log'),
            level: 'error'
        })
    ]
});

// Helper methods
const log = {
    info: (message, meta = {}) => logger.info(message, meta),
    error: (message, meta = {}) => logger.error(message, meta),
    warn: (message, meta = {}) => logger.warn(message, meta),
    debug: (message, meta = {}) => logger.debug(message, meta),
    step: (message) => logger.info(`Step: ${message}`),
    startTest: (testName) => logger.info(`🚀 Starting Test: ${testName}`),
    endTest: (testName, status) => logger.info(`✨ Test Completed: ${testName} - Status: ${status}`),
    startSuite: (suiteName) => logger.info(`📑 Starting Test Suite: ${suiteName}`),
    endSuite: (suiteName) => logger.info(`📑 Completed Test Suite: ${suiteName}`)
};

export { log };
