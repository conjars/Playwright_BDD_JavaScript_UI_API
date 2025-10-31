# Test Execution Guide

## Running Tests

### 1. Basic Test Execution

```bash
# Run all tests
npm test

# Run specific feature
npm test features/login.feature

# Run with specific browser
npm run test:chrome
npm run test:chrome-headless
npm run test:edge
npm run test:edge-headless
```

### 2. Tag-Based Execution

```bash
# Run smoke tests
npm test -- --tags "@smoke"

# Run regression tests
npm test -- --tags "@regression"

# Complex tag expressions
npm test -- --tags "@smoke and @critical"
npm test -- --tags "@regression and not @wip"
npm test -- --tags "@smoke or @sanity"
```

### 3. Environment-Based Execution

```bash
# Run in QA environment
npm test

# Run in staging
npm run test:staging

# Run in production
npm run test:prod
```

## Configuration

### 1. Browser Configuration (config/config.json)

```json
{
  "browsers": {
    "chrome": {
      "headless": false,
      "slowMo": 0,
      "screenshot": "on",
      "video": "retain-on-failure"
    },
    "chromium": {
      "headless": false,
      "slowMo": 0,
      "screenshot": "on",
      "video": "retain-on-failure"
    }
  }
}
```

### 2. Environment Configuration (config/api.config.json)

```json
{
  "qa": {
    "baseUrl": "https://qa.example.com",
    "endpoints": {
      "login": "/api/login"
    }
  },
  "staging": {
    "baseUrl": "https://staging.example.com"
  }
}
```

## Test Organization

### 1. Feature File Structure

```gherkin
@smoke @login
Feature: Login Functionality

  @critical
  Scenario: Valid login
    Given I am on the login page
    When I enter valid credentials
    Then I should be logged in

  @negative
  Scenario Outline: Invalid login
    Given I am on the login page
    When I enter "<username>" and "<password>"
    Then I should see error message

    Examples:
      | username | password |
      | invalid  | wrong    |
      | empty    |          |
```

### 2. Step Definition Organization

```javascript
// step-definitions/login-steps.js
import { Given, When, Then } from '@cucumber/cucumber';
import { LoginPage } from '../page-objects/login-page';

Given('I am on the login page', async function() {
    const loginPage = new LoginPage(this.page);
    await loginPage.navigate();
});
```

## Reporting

### 1. HTML Reports

```bash
# Generate HTML report
npm run report
```

### 2. Allure Reports

```bash
# Generate and open Allure report
npm run report:allure
```

## Parallel Execution

### 1. Configure Parallel Run

In `cucumber.js`:
```javascript
module.exports = {
    default: {
        parallel: 2,
        format: ['progress-bar']
    }
}
```

### 2. Run Tests in Parallel

```bash
npm test -- --parallel 2
```

## Retry Logic

### 1. Configure Retries

In `config.json`:
```json
{
  "retry": {
    "enabled": true,
    "maxRetries": 1,
    "onlyFailures": true
  }
}
```

### 2. Run with Retry

```bash
npm run test:retry
```

## Debug Mode

### 1. Enable Debug Logs

```bash
# Run with debug logs
DEBUG=pw:api npm test

# Run with all debug info
DEBUG=* npm test
```

### 2. Visual Debugging

```bash
# Run with slow motion
PWSLOW=1000 npm test

# Run with browser visible
npm run test:chrome
```

## CI/CD Integration

### 1. GitHub Actions

```yaml
name: E2E Tests
on: [push]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
      - name: Install dependencies
        run: npm ci
      - name: Install browsers
        run: npx playwright install
      - name: Run tests
        run: npm test
```

### 2. Jenkins Pipeline

```groovy
pipeline {
    agent any
    stages {
        stage('Test') {
            steps {
                sh 'npm ci'
                sh 'npx playwright install'
                sh 'npm test'
            }
        }
    }
}
```

## Best Practices

1. **Test Organization**
   - Use meaningful tags
   - Group related scenarios
   - Maintain test independence

2. **Execution Strategy**
   - Run smoke tests first
   - Use parallel execution
   - Enable retries for flaky tests

3. **Configuration Management**
   - Use environment variables
   - Separate config by environment
   - Version control sensitive data

4. **Reporting**
   - Generate reports always
   - Include screenshots/videos
   - Monitor trends
