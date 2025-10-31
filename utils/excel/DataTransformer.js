class DataTransformer {
    /**
     * Transform data based on predefined rules
     * @param {Object} data - Input data
     * @param {Object} rules - Transformation rules
     * @returns {Object} - Transformed data
     */
    static transformData(data, rules) {
        const transformed = { ...data };
        
        for (const sheetName in transformed) {
            if (rules[sheetName]) {
                transformed[sheetName].data = transformed[sheetName].data.map(row => 
                    this.applyTransformRules(row, rules[sheetName])
                );
            }
        }
        
        return transformed;
    }

    /**
     * Apply transformation rules to a row
     * @param {Object} row - Row data
     * @param {Object} rules - Rules for the sheet
     * @returns {Object} - Transformed row
     */
    static applyTransformRules(row, rules) {
        const transformedRow = { ...row };
        
        for (const [field, rule] of Object.entries(rules)) {
            if (transformedRow.hasOwnProperty(field)) {
                transformedRow[field] = this.applyRule(transformedRow[field], rule);
            }
        }
        
        return transformedRow;
    }

    /**
     * Apply a single transformation rule
     * @param {any} value - Value to transform
     * @param {Object} rule - Transformation rule
     * @returns {any} - Transformed value
     */
    static applyRule(value, rule) {
        switch (rule.type) {
            case 'currency':
                return this.formatCurrency(value, rule.options);
            case 'date':
                return this.formatDate(value, rule.options);
            case 'number':
                return this.formatNumber(value, rule.options);
            case 'text':
                return this.formatText(value, rule.options);
            case 'custom':
                return rule.transform(value);
            default:
                return value;
        }
    }

    /**
     * Format currency values
     */
    static formatCurrency(value, options = {}) {
        const number = parseFloat(value.toString().replace(/[^0-9.-]/g, ''));
        return new Intl.NumberFormat(options.locale || 'en-US', {
            style: 'currency',
            currency: options.currency || 'USD'
        }).format(number);
    }

    /**
     * Format date values
     */
    static formatDate(value, options = {}) {
        const date = new Date(value);
        return date.toLocaleDateString(options.locale || 'en-US', options.dateFormat || {});
    }

    /**
     * Format number values
     */
    static formatNumber(value, options = {}) {
        const number = parseFloat(value);
        return new Intl.NumberFormat(options.locale || 'en-US', options).format(number);
    }

    /**
     * Format text values
     */
    static formatText(value, options = {}) {
        let result = value.toString();
        
        if (options.case === 'upper') result = result.toUpperCase();
        if (options.case === 'lower') result = result.toLowerCase();
        if (options.trim) result = result.trim();
        if (options.maxLength) result = result.slice(0, options.maxLength);
        
        return result;
    }
}

module.exports = DataTransformer;
