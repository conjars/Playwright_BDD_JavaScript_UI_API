# Test Execution Strategies Guide

## 1. Feature Level Execution

### Running Single Feature File
```bash
# Basic feature file execution
npm test features/login.feature

# Run with specific browser
npm run test:chrome features/login.feature
npm run test:chrome-headless features/login.feature

# Run in specific environment
npm run test:staging features/login.feature
```

### Running Multiple Feature Files
```bash
# Run multiple specific features
npm test features/login.feature features/checkout.feature

# Run all features in a directory
npm test features/api/
```

## 2. Tag-Based Execution

### Basic Tag Execution
```bash
# Run scenarios with specific tag
npm test -- --tags "@smoke"
npm test -- --tags "@regression"
npm test -- --tags "@api"

# Run with environment and browser
npm run test:chrome -- --tags "@smoke"
npm run test:staging -- --tags "@regression"
```

### Complex Tag Expressions
```bash
# AND condition
npm test -- --tags "@smoke and @critical"

# OR condition
npm test -- --tags "@smoke or @sanity"

# NOT condition
npm test -- --tags "not @wip"

# Complex combinations
npm test -- --tags "@regression and not @slow"
npm test -- --tags "@api and (@smoke or @sanity)"
```

## 3. Parallel Execution

### Configuration Setup
1. Update `cucumber.js` file:
```javascript
module.exports = {
    default: {
        parallel: 3,
        format: ['progress-bar'],
        paths: ['features/**/*.feature'],
        requireModule: ['ts-node/register'],
        require: ['setup/**/*.js', 'step-definitions/**/*.js'],
        format: [
            'json:reports/cucumber-report.json',
            '@cucumber/pretty-formatter'
        ]
    }
}
```

2. Update `package.json` script:
```json
{
    "scripts": {
        "test:parallel": "cross-env NODE_OPTIONS=\"--experimental-json-modules --no-warnings\" cucumber-js --parallel 3",
        "test:parallel:tags": "cross-env NODE_OPTIONS=\"--experimental-json-modules --no-warnings\" cucumber-js --parallel 3 --tags"
    }
}
```

### Running Parallel Tests
```bash
# Run all tests in parallel with 3 threads
npm run test:parallel

# Run specific tags in parallel
npm run test:parallel:tags "@smoke"

# Run parallel with specific browser
cross-env BROWSER=chrome npm run test:parallel

# Run parallel in specific environment with tags
cross-env ENV=staging npm run test:parallel:tags "@regression"
```

### Parallel Execution with Retry
```bash
# Run parallel with retry
npm run test:parallel -- --retry 1

# Run parallel with tags and retry
npm run test:parallel:tags "@smoke" -- --retry 1
```

## 4. Advanced Execution Strategies

### Feature-Level Parallelization
```bash
# Run specific features in parallel
npm run test:parallel features/login.feature features/checkout.feature

# Run directory of features in parallel
npm run test:parallel features/api/
```

### Tag-Based Parallel Execution
```bash
# Run multiple tag combinations in parallel
npm run test:parallel:tags "@smoke or @regression"

# Run critical tests in parallel
npm run test:parallel:tags "@critical and not @slow"
```

### Environment-Specific Parallel Runs
```bash
# Run in staging with parallel execution
cross-env ENV=staging npm run test:parallel

# Run specific tags in production parallel
cross-env ENV=prod npm run test:parallel:tags "@smoke"
```

## 5. Best Practices for Parallel Execution

1. **Test Independence**
   - Ensure tests don't depend on each other
   - Use unique test data for each scenario
   - Clean up test data after execution

2. **Resource Management**
   - Monitor system resources
   - Adjust thread count based on CPU/Memory
   - Consider CI/CD environment limitations

3. **Test Data Handling**
   - Use separate test data for parallel runs
   - Implement proper cleanup mechanisms
   - Avoid shared resource conflicts

4. **Reporting**
   - Configure merged reports for parallel runs
   - Include thread ID in logs
   - Track execution time per thread

## 6. Examples

### Example 1: Smoke Test Suite
```bash
# Run smoke tests in parallel
npm run test:parallel:tags "@smoke" -- --retry 1
```

### Example 2: Multi-Environment Testing
```bash
# Run regression in multiple environments
cross-env ENV=qa npm run test:parallel:tags "@regression" & \
cross-env ENV=staging npm run test:parallel:tags "@regression"
```

### Example 3: Browser Matrix
```bash
# Run tests across different browsers in parallel
cross-env BROWSER=chrome npm run test:parallel & \
cross-env BROWSER=edge npm run test:parallel
```

## 7. Troubleshooting Parallel Runs

### Common Issues and Solutions

1. **Resource Conflicts**
   - Reduce thread count
   - Monitor system resources
   - Use unique test data per thread

2. **Report Aggregation**
   - Use proper report merging
   - Check for file write conflicts
   - Implement proper cleanup

3. **Test Failures**
   - Check for shared resource issues
   - Verify test independence
   - Review cleanup procedures
