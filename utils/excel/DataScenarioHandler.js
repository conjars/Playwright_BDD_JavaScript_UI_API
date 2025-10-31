class DataScenarioHandler {
    /**
     * Handle different data scenarios
     */
    static scenarios = {
        // Financial data scenario
        financial: {
            transformations: {
                amount: {
                    type: 'currency',
                    options: { currency: 'USD', minimumFractionDigits: 2 }
                },
                transactionDate: {
                    type: 'date',
                    options: { format: 'yyyy-MM-dd' }
                },
                accountNumber: {
                    type: 'text',
                    options: { pattern: '^\\d{10}$' }
                }
            },
            validations: {
                amount: {
                    type: 'number',
                    min: 0,
                    required: true
                },
                transactionType: {
                    type: 'enum',
                    values: ['CREDIT', 'DEBIT', 'TRANSFER']
                }
            }
        },

        // HR data scenario
        hr: {
            transformations: {
                employeeId: {
                    type: 'text',
                    options: { pattern: '^EMP\\d{6}$' }
                },
                salary: {
                    type: 'currency',
                    options: { currency: 'USD' }
                },
                joinDate: {
                    type: 'date',
                    options: { format: 'MM/dd/yyyy' }
                }
            },
            validations: {
                email: {
                    type: 'email',
                    required: true
                },
                department: {
                    type: 'enum',
                    values: ['IT', 'HR', 'FINANCE', 'SALES']
                }
            }
        },

        // Inventory data scenario
        inventory: {
            transformations: {
                sku: {
                    type: 'text',
                    options: { pattern: '^[A-Z]{2}\\d{6}$' }
                },
                quantity: {
                    type: 'number',
                    options: { minimumValue: 0 }
                },
                lastUpdated: {
                    type: 'date',
                    options: { format: 'yyyy-MM-dd HH:mm:ss' }
                }
            },
            validations: {
                quantity: {
                    type: 'number',
                    min: 0,
                    required: true
                },
                location: {
                    type: 'regex',
                    pattern: '^[A-Z]\\d{2}-[A-Z]\\d{2}$'
                }
            }
        },

        // Customer data scenario
        customer: {
            transformations: {
                customerId: {
                    type: 'text',
                    options: { pattern: '^CUST\\d{8}$' }
                },
                phoneNumber: {
                    type: 'text',
                    options: { pattern: '^\\+?\\d{10,15}$' }
                },
                registrationDate: {
                    type: 'date',
                    options: { format: 'MM/dd/yyyy' }
                }
            },
            validations: {
                email: {
                    type: 'email',
                    required: true
                },
                status: {
                    type: 'enum',
                    values: ['ACTIVE', 'INACTIVE', 'PENDING']
                }
            }
        }
    };

    /**
     * Get scenario configuration
     * @param {string} scenarioType - Type of data scenario
     * @returns {Object} Scenario configuration
     */
    static getScenario(scenarioType) {
        return this.scenarios[scenarioType] || null;
    }

    /**
     * Apply scenario-specific transformations
     * @param {Object} data - Data to transform
     * @param {string} scenarioType - Type of data scenario
     * @returns {Object} Transformed data
     */
    static applyScenarioTransformations(data, scenarioType) {
        const scenario = this.getScenario(scenarioType);
        if (!scenario) return data;

        const transformed = { ...data };
        Object.entries(scenario.transformations).forEach(([field, rule]) => {
            if (transformed.hasOwnProperty(field)) {
                transformed[field] = this.applyTransformation(transformed[field], rule);
            }
        });

        return transformed;
    }

    /**
     * Validate data against scenario rules
     * @param {Object} data - Data to validate
     * @param {string} scenarioType - Type of data scenario
     * @returns {Object} Validation results
     */
    static validateScenario(data, scenarioType) {
        const scenario = this.getScenario(scenarioType);
        if (!scenario) return { valid: true, errors: [] };

        const errors = [];
        Object.entries(scenario.validations).forEach(([field, rule]) => {
            if (rule.required && !data[field]) {
                errors.push({
                    field,
                    message: 'Required field is missing'
                });
                return;
            }

            if (data[field]) {
                const error = this.validateField(data[field], rule);
                if (error) {
                    errors.push({
                        field,
                        message: error
                    });
                }
            }
        });

        return {
            valid: errors.length === 0,
            errors
        };
    }

    /**
     * Apply specific transformation
     * @param {any} value - Value to transform
     * @param {Object} rule - Transformation rule
     * @returns {any} Transformed value
     */
    static applyTransformation(value, rule) {
        switch (rule.type) {
            case 'currency':
                return new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: rule.options.currency
                }).format(value);
            case 'date':
                return new Date(value).toLocaleDateString('en-US', rule.options);
            case 'text':
                if (rule.options.pattern) {
                    return value.toString().match(new RegExp(rule.options.pattern))
                        ? value
                        : null;
                }
                return value.toString();
            default:
                return value;
        }
    }

    /**
     * Validate field value
     * @param {any} value - Value to validate
     * @param {Object} rule - Validation rule
     * @returns {string|null} Error message or null
     */
    static validateField(value, rule) {
        switch (rule.type) {
            case 'email':
                return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
                    ? null
                    : 'Invalid email format';
            case 'enum':
                return rule.values.includes(value)
                    ? null
                    : `Value must be one of: ${rule.values.join(', ')}`;
            case 'regex':
                return new RegExp(rule.pattern).test(value)
                    ? null
                    : 'Invalid format';
            case 'number':
                const num = Number(value);
                if (isNaN(num)) return 'Invalid number';
                if (rule.min !== undefined && num < rule.min) return `Must be at least ${rule.min}`;
                if (rule.max !== undefined && num > rule.max) return `Must be at most ${rule.max}`;
                return null;
            default:
                return null;
        }
    }
}

module.exports = DataScenarioHandler;
