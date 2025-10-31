import DataTransformer from '../utils/excel/DataTransformer.js';
import DataValidator from '../utils/excel/DataValidator.js';

// Example usage in your tests
async function exampleExcelWorkflow() {
    // 1. Define transformation rules
    const transformRules = {
        'Users': {
            'salary': {
                type: 'currency',
                options: { currency: 'USD' }
            },
            'joinDate': {
                type: 'date',
                options: { dateFormat: { dateStyle: 'medium' } }
            },
            'status': {
                type: 'text',
                options: { case: 'upper' }
            },
            'rating': {
                type: 'number',
                options: { maximumFractionDigits: 1 }
            }
        },
        'Products': {
            'price': {
                type: 'currency',
                options: { currency: 'EUR' }
            },
            'description': {
                type: 'text',
                options: { maxLength: 100, trim: true }
            }
        }
    };

    // 2. Define validation rules
    const validationRules = {
        'Users': {
            'email': {
                type: 'email',
                required: true
            },
            'salary': {
                type: 'number',
                min: 0,
                max: 1000000
            },
            'status': {
                type: 'enum',
                values: ['ACTIVE', 'INACTIVE', 'PENDING']
            },
            'rating': {
                type: 'number',
                min: 0,
                max: 5
            }
        },
        'Products': {
            'price': {
                type: 'number',
                min: 0,
                required: true
            },
            'sku': {
                type: 'regex',
                pattern: '^[A-Z]{2}\\d{6}$',
                required: true
            },
            'inStock': {
                type: 'custom',
                validate: (value) => {
                    return typeof value === 'boolean' || 'Must be a boolean value';
                }
            }
        }
    };

    // 3. Example of using in your test
    const excelPage = new ExcelOperationsPage(page);
    
    const results = await excelPage.completeExcelWorkflow(
        'Export to Excel',
        'Import Excel',
        (data) => {
            // Transform the data
            const transformedData = DataTransformer.transformData(data, transformRules);
            
            // Validate the transformed data
            const isValid = DataValidator.validate(transformedData, validationRules);
            if (!isValid) {
                console.log('Validation errors:', DataValidator.getErrors());
                // Handle validation errors as needed
            }
            
            return transformedData;
        },
        {
            // Additional options
            selectors: {
                salary: '.salary-cell',
                email: '.email-cell',
                status: '.status-cell'
            },
            validation: {
                stopOnError: false,
                errorReport: 'detailed'
            }
        }
    );

    // 4. Check results
    if (results.uiVerificationSuccess) {
        console.log('Excel workflow completed successfully');
        
        if (results.healingApplied.length > 0) {
            console.log('AI healing was applied:', results.healingApplied);
        }
    } else {
        console.error('Differences found:', results.differences);
    }
}

module.exports = { exampleExcelWorkflow };
