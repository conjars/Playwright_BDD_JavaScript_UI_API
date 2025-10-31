# Framework Overview

## Architecture

```
├── config/                  # Configuration files
│   ├── config.json         # Main configuration
│   ├── api.config.json     # API endpoints configuration
│   └── db.config.json      # Database configuration
├── features/               # Cucumber feature files
├── page-objects/           # Page Object Models
├── setup/                  # Framework setup
├── step-definitions/       # Step implementations
├── utils/                  # Utilities
│   ├── AutoHealingLocator.js
│   ├── RestAssuredClient.js
│   └── excel/
└── reports/               # Test reports

```

## Key Components

### 1. Test Layer (features/)
- BDD scenarios written in Gherkin syntax
- Support for tags (@smoke, @regression, etc.)
- Data-driven testing using Scenario Outline
- Background steps for common preconditions

### 2. Implementation Layer (step-definitions/)
- Step definitions matching Gherkin steps
- Integration with page objects
- Custom parameter types
- Shared step definitions

### 3. Page Object Layer (page-objects/)
- Encapsulation of page elements and actions
- Auto-healing element locators
- Smart waiting strategies
- Reusable page interactions

### 4. Configuration Layer (config/)
- Environment-specific settings
- Browser configurations
- API endpoints
- Test data management

### 5. Utility Layer (utils/)
- Auto-healing mechanism
- API client utilities
- Excel operations
- Custom reporters

## Design Principles

1. **Separation of Concerns**
   - Clear separation between test scenarios and implementation
   - Modular and maintainable code structure
   - Reusable components

2. **Self-Healing**
   - Automatic recovery from locator changes
   - Smart element location strategies
   - Healing history and reporting

3. **Data-Driven**
   - External test data management
   - Dynamic data generation
   - Environment-specific configurations

4. **Reporting**
   - Detailed HTML reports
   - Allure integration
   - Auto-healing statistics
   - Screenshot and video capture

## Framework Features

1. **Cross-Browser Testing**
   - Chrome, Chromium, Edge support
   - Headless mode support
   - Browser-specific configurations

2. **Multi-Environment Support**
   - QA, Staging, Production environments
   - Environment-specific configurations
   - Easy environment switching

3. **API Testing**
   - REST API support
   - Request/Response validation
   - API authentication handling

4. **Smart Excel Operations**
   - Excel data reading/writing
   - Auto-healing column mappings
   - Data validation and comparison

5. **Comprehensive Reporting**
   - Cucumber HTML reports
   - Allure reports
   - Auto-healing statistics
   - Screenshot and video evidence
