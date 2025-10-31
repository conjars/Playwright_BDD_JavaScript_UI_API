class DataValidator {
    constructor() {
        this.errors = [];
    }

    /**
     * Validate data against rules
     * @param {Object} data - Data to validate
     * @param {Object} rules - Validation rules
     * @returns {boolean} - Validation result
     */
    validate(data, rules) {
        this.errors = [];
        
        for (const sheetName in data) {
            if (rules[sheetName]) {
                this.validateSheet(data[sheetName], rules[sheetName], sheetName);
            }
        }
        
        return this.errors.length === 0;
    }

    /**
     * Validate a single sheet
     * @param {Object} sheetData - Sheet data
     * @param {Object} rules - Sheet rules
     * @param {string} sheetName - Name of the sheet
     */
    validateSheet(sheetData, rules, sheetName) {
        sheetData.data.forEach((row, index) => {
            this.validateRow(row, rules, sheetName, index + 1);
        });
    }

    /**
     * Validate a single row
     * @param {Object} row - Row data
     * @param {Object} rules - Validation rules
     * @param {string} sheetName - Sheet name
     * @param {number} rowIndex - Row index
     */
    validateRow(row, rules, sheetName, rowIndex) {
        for (const [field, rule] of Object.entries(rules)) {
            if (rule.required && !row[field]) {
                this.addError(sheetName, rowIndex, field, 'Required field is missing');
                continue;
            }

            if (row[field]) {
                this.validateField(row[field], rule, sheetName, rowIndex, field);
            }
        }
    }

    /**
     * Validate a single field
     * @param {any} value - Field value
     * @param {Object} rule - Validation rule
     * @param {string} sheetName - Sheet name
     * @param {number} rowIndex - Row index
     * @param {string} field - Field name
     */
    validateField(value, rule, sheetName, rowIndex, field) {
        switch (rule.type) {
            case 'number':
                this.validateNumber(value, rule, sheetName, rowIndex, field);
                break;
            case 'date':
                this.validateDate(value, rule, sheetName, rowIndex, field);
                break;
            case 'email':
                this.validateEmail(value, sheetName, rowIndex, field);
                break;
            case 'regex':
                this.validateRegex(value, rule.pattern, sheetName, rowIndex, field);
                break;
            case 'enum':
                this.validateEnum(value, rule.values, sheetName, rowIndex, field);
                break;
            case 'custom':
                this.validateCustom(value, rule.validate, sheetName, rowIndex, field);
                break;
        }
    }

    /**
     * Validate number values
     */
    validateNumber(value, rule, sheetName, rowIndex, field) {
        const num = parseFloat(value);
        
        if (isNaN(num)) {
            this.addError(sheetName, rowIndex, field, 'Invalid number format');
            return;
        }

        if (rule.min !== undefined && num < rule.min) {
            this.addError(sheetName, rowIndex, field, `Value below minimum: ${rule.min}`);
        }

        if (rule.max !== undefined && num > rule.max) {
            this.addError(sheetName, rowIndex, field, `Value above maximum: ${rule.max}`);
        }
    }

    /**
     * Validate date values
     */
    validateDate(value, rule, sheetName, rowIndex, field) {
        const date = new Date(value);
        
        if (isNaN(date.getTime())) {
            this.addError(sheetName, rowIndex, field, 'Invalid date format');
            return;
        }

        if (rule.minDate && date < new Date(rule.minDate)) {
            this.addError(sheetName, rowIndex, field, `Date before minimum: ${rule.minDate}`);
        }

        if (rule.maxDate && date > new Date(rule.maxDate)) {
            this.addError(sheetName, rowIndex, field, `Date after maximum: ${rule.maxDate}`);
        }
    }

    /**
     * Validate email format
     */
    validateEmail(value, sheetName, rowIndex, field) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            this.addError(sheetName, rowIndex, field, 'Invalid email format');
        }
    }

    /**
     * Validate against regex pattern
     */
    validateRegex(value, pattern, sheetName, rowIndex, field) {
        if (!new RegExp(pattern).test(value)) {
            this.addError(sheetName, rowIndex, field, 'Value does not match required pattern');
        }
    }

    /**
     * Validate enum values
     */
    validateEnum(value, allowedValues, sheetName, rowIndex, field) {
        if (!allowedValues.includes(value)) {
            this.addError(sheetName, rowIndex, field, `Value must be one of: ${allowedValues.join(', ')}`);
        }
    }

    /**
     * Validate using custom function
     */
    validateCustom(value, validateFn, sheetName, rowIndex, field) {
        const result = validateFn(value);
        if (result !== true) {
            this.addError(sheetName, rowIndex, field, result || 'Custom validation failed');
        }
    }

    /**
     * Add validation error
     */
    addError(sheetName, rowIndex, field, message) {
        this.errors.push({
            sheetName,
            rowIndex,
            field,
            message
        });
    }

    /**
     * Get validation errors
     */
    getErrors() {
        return this.errors;
    }
}

module.exports = new DataValidator();
