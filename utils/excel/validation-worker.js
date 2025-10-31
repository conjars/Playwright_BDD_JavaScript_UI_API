import { parentPort, workerData } from 'worker_threads';
import DataValidator from './DataValidator.js';

// Validate chunk of data
function validateChunk() {
    const { chunk, rules, sheetName, chunkIndex } = workerData;
    const errors = [];
    const processedData = [];

    chunk.forEach((row, rowIndex) => {
        const actualRowIndex = chunkIndex * chunk.length + rowIndex + 1;
        const rowErrors = [];

        // Validate each field
        Object.entries(rules).forEach(([field, rule]) => {
            if (row.hasOwnProperty(field)) {
                const error = validateField(row[field], rule, field);
                if (error) {
                    rowErrors.push({
                        field,
                        message: error,
                        value: row[field]
                    });
                }
            } else if (rule.required) {
                rowErrors.push({
                    field,
                    message: 'Required field is missing',
                    value: undefined
                });
            }
        });

        // Add row-level errors
        if (rowErrors.length > 0) {
            errors.push({
                sheetName,
                rowIndex: actualRowIndex,
                errors: rowErrors
            });
        }

        // Clean and transform data
        const cleanedRow = cleanRow(row, rules);
        processedData.push(cleanedRow);
    });

    parentPort.postMessage({
        chunkIndex,
        errors,
        data: processedData
    });
}

function validateField(value, rule, field) {
    if (!value && rule.required) {
        return 'Required field is missing';
    }

    switch (rule.type) {
        case 'number':
            return validateNumber(value, rule);
        case 'date':
            return validateDate(value, rule);
        case 'email':
            return validateEmail(value);
        case 'regex':
            return validateRegex(value, rule.pattern);
        case 'enum':
            return validateEnum(value, rule.values);
        default:
            return null;
    }
}

function cleanRow(row, rules) {
    const cleaned = { ...row };

    Object.entries(rules).forEach(([field, rule]) => {
        if (cleaned.hasOwnProperty(field)) {
            cleaned[field] = cleanField(cleaned[field], rule);
        }
    });

    return cleaned;
}

function cleanField(value, rule) {
    if (!value) return value;

    switch (rule.type) {
        case 'number':
            return Number(value);
        case 'date':
            return new Date(value);
        case 'string':
            return String(value).trim();
        default:
            return value;
    }
}

// Validation helper functions
function validateNumber(value, rule) {
    if (isNaN(Number(value))) return 'Invalid number format';
    const num = Number(value);
    if (rule.min !== undefined && num < rule.min) return `Value below minimum: ${rule.min}`;
    if (rule.max !== undefined && num > rule.max) return `Value above maximum: ${rule.max}`;
    return null;
}

function validateDate(value, rule) {
    const date = new Date(value);
    if (isNaN(date.getTime())) return 'Invalid date format';
    if (rule.minDate && date < new Date(rule.minDate)) return `Date before minimum: ${rule.minDate}`;
    if (rule.maxDate && date > new Date(rule.maxDate)) return `Date after maximum: ${rule.maxDate}`;
    return null;
}

function validateEmail(value) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value) ? null : 'Invalid email format';
}

function validateRegex(value, pattern) {
    return new RegExp(pattern).test(value) ? null : 'Value does not match required pattern';
}

function validateEnum(value, allowedValues) {
    return allowedValues.includes(value) ? null : `Value must be one of: ${allowedValues.join(', ')}`;
}

validateChunk();
