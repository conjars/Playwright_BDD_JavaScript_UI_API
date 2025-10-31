# Playwright JavaScript BDD Framework Documentation

## Overview
This is a Behavior Driven Development (BDD) test automation framework built using:
- Playwright
- Cucumber.js
- Chai Assertions
- Cucumber HTML Reporter

## Framework Structure
```
├── features/                 # Gherkin feature files
│   └── login.feature        # Test scenarios in BDD format
├── page-objects/            # Page Object Model classes
│   └── login-page.js       # Login page elements and actions
├── setup/                   # Framework setup and configuration
│   ├── assertions.js       # Chai assertions setup
│   └── hooks.js           # Cucumber hooks for test lifecycle
├── step-definitions/        # Step definition files
│   └── login-step.js      # Implementation of feature file steps
├── reports/                 # Test execution reports
│   └── cucumber_report.html # HTML test report
├── cucumber.js             # Cucumber configuration
├── package.json            # Project dependencies and scripts
└── reporter.js             # HTML reporter configuration
```

## Key Components

### 1. Feature Files (`features/*.feature`)
- Written in Gherkin syntax
- Contains test scenarios in Given-When-Then format
- Supports Scenario Outline for data-driven testing

### 2. Page Objects (`page-objects/*.js`)
- Implements Page Object Model design pattern
- Encapsulates page elements and actions
- Provides reusable page interaction methods

### 3. Step Definitions (`step-definitions/*.js`)
- Implements the steps defined in feature files
- Links Gherkin statements to actual test code
- Uses page objects for page interactions

### 4. Hooks (`setup/hooks.js`)
- Manages test lifecycle events
- Handles browser setup and teardown
- Creates new context and page for each scenario

### 5. Assertions (`setup/assertions.js`)
- Uses Chai assertion library
- Provides various assertion methods for validation

## Test Execution

### Prerequisites
- Node.js installed
- Dependencies installed (`npm install`)

### Running Tests
```bash
# Run all tests
npm test

# Generate HTML report
npm run report
```

### Configuration Files
1. `cucumber.js`: Cucumber configuration and options
2. `reporter.js`: HTML report configuration
3. `package.json`: Script definitions and dependencies

## Dependencies
- `@cucumber/cucumber`: BDD test framework
- `playwright`: Browser automation library
- `chai`: Assertion library
- `cucumber-html-reporter`: HTML report generation
- `prettier`: Code formatting

## Best Practices
1. Use Page Object Model for better maintainability
2. Write reusable step definitions
3. Use proper hooks for setup and teardown
4. Implement proper assertions for validations
5. Generate and maintain test reports

## Reports
The framework generates two types of reports:
1. JSON report (`cucumber_report.json`)
2. HTML report (`reports/cucumber_report.html`)
