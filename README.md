# Playwright JS BDD Framework with Auto-healing

A comprehensive end-to-end testing framework using Playwright, Cucumber.js, and auto-healing capabilities.

## 🚀 Features

- **BDD Testing**: Using Cucumber.js for behavior-driven development
- **Auto-healing Locators**: Smart element location with multiple fallback strategies
- **Cross-browser Testing**: Support for Chromium, Chrome, and Edge
- **Environment Support**: QA, Staging, and Production environments
- **Reporting**: Allure and Cucumber HTML reports
- **Excel Integration**: Smart Excel operations with auto-healing capabilities
- **API Testing**: Built-in REST API testing support

## 📋 Prerequisites

- Node.js (Latest LTS version)
- npm (comes with Node.js)
- Supported browsers (Chrome, Edge)

## 🛠️ Installation

```bash
# Clone the repository
git clone <repository-url>

# Install dependencies
npm install

# Install Playwright browsers
npx playwright install
```

## 🏃‍♂️ Running Tests

### Running Feature Files

```bash
# Run all features
npm test

# Run specific feature file
npm test features/login.feature

# Run with specific browser
npm run test:chrome
npm run test:chrome-headless
npm run test:edge
npm run test:edge-headless

# Run in specific environment
npm run test:staging
npm run test:prod
```

### Running with Tags

To run scenarios with specific tags, use:

```bash
# Run scenarios with @smoke tag
npm test -- --tags "@smoke"

# Run scenarios with multiple tags
npm test -- --tags "@smoke and @regression"
npm test -- --tags "@smoke or @regression"
npm test -- --tags "not @wip"
```

## 🔄 Auto-healing Process

The framework includes a sophisticated auto-healing mechanism that helps maintain test stability when the UI changes.

### How Auto-healing Works

1. **Primary Location**: First attempts to find elements using original locators
2. **Healing Strategies**: If primary location fails, applies multiple healing strategies:
   - Dynamic ID handling
   - Aria label matching
   - Text content matching
   - Nearest neighbor analysis
   - CSS selector alternatives
   - Data-test-id lookup
   - AI-based locator suggestions
   - Relative locator computation
   - Shadow DOM traversal
   - Iframe content search
   - Fuzzy matching
   - Semantic matching

### Auto-healing Configuration

```javascript
// Configure auto-healing in setup/hooks.js
BeforeAll(async function () {
    global.autoHeal = new AutoHealingLocator({
        maxAttempts: 3,
        aiSimilarityThreshold: 0.8,
        fuzzyMatchThreshold: 0.7
    });
});
```

### Healing Reports

Auto-healing generates reports showing:
- Successfully healed elements
- Healing strategies applied
- Success rate of different strategies
- Suggestions for locator improvements

```bash
# Generate healing report
npm run report
```

## 📊 Reporting

### Allure Reports

```bash
# Generate and open Allure report
npm run report:allure
```

### Cucumber HTML Reports

```bash
# Generate Cucumber HTML report
npm run report
```

## 🔍 Smart Excel Operations

The framework includes smart Excel handling with auto-healing capabilities:

- Column mapping healing
- Header recognition
- Data validation
- Smart data comparison

```javascript
const excelManager = new ExcelManager();
await excelManager.readExcelWithHealing(filePath);
```

## 🏗️ Project Structure

```
├── config/
│   ├── config.json          # Test configuration
│   ├── api.config.json      # API endpoints configuration
│   └── db.config.json       # Database configuration
├── features/               # Cucumber feature files
├── page-objects/          # Page object models
├── setup/
│   ├── hooks.js           # Cucumber hooks
│   └── assertions.js      # Custom assertions
├── step-definitions/      # Step definitions
├── utils/
│   ├── AutoHealingLocator.js
│   ├── RestAssuredClient.js
│   └── excel/
│       ├── ExcelManager.js
│       └── SmartColumnMapper.js
└── reports/              # Test reports
```

## 📝 License

ISC License

## 🏢 Organization

**Evernorth Automation Team**

This framework is maintained and developed by the Evernorth Quality Engineering Team.

## 📧 Contact

For questions, issues, or contributions, please contact the Evernorth Automation Team.

------------------------------------------------------------------------------------------------------------------------

![image](https://user-images.githubusercontent.com/26399692/166552706-651030f5-795f-444f-8d50-7517426ab4d2.png)
![image](https://user-images.githubusercontent.com/26399692/166552661-bf0ca2d6-f9f7-4a31-8658-95ff822b7d57.png)
![image](https://user-images.githubusercontent.com/26399692/166552768-5aa618af-ef25-4c98-87f1-2c20c49c17fc.png)
![image](https://user-images.githubusercontent.com/26399692/166552844-4d6b6850-d3dc-46bc-80e5-fa36c380f481.png)
![image](https://user-images.githubusercontent.com/26399692/166552803-c58625f5-ea46-47e3-b84f-e292a6182654.png)
![image](https://user-images.githubusercontent.com/26399692/166553026-68447349-05bd-4bb3-9a79-88333bdac8ae.png)
![image](https://user-images.githubusercontent.com/26399692/166553130-58c85d2b-67fb-40b2-8c7a-8a9f50a22f10.png)
![image](https://user-images.githubusercontent.com/26399692/166553202-3695fb9f-a7e1-450c-9143-621ec13bcc8e.png)



