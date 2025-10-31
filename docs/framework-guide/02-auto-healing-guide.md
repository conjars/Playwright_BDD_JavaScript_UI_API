# Auto-Healing Functionality Guide

## Overview

The auto-healing functionality in this framework provides automatic recovery from locator failures by implementing multiple fallback strategies. This ensures test stability even when the application UI changes.

## How Auto-Healing Works

### 1. Locator Strategy Hierarchy

```javascript
class AutoHealingLocator {
    constructor() {
        this.healingStrategies = [
            this.tryDynamicId,
            this.tryAriaLabel,
            this.tryTextContent,
            this.tryNearestNeighbor,
            this.tryCssSelector,
            this.tryDataTestId,
            this.tryAIBasedLocator,
            this.tryRelativeLocator,
            this.tryShadowDOM,
            this.tryIframeContent,
            this.tryFuzzyMatch,
            this.trySemanticMatch
        ];
    }
}
```

### 2. Healing Process

1. **Initial Attempt**
   - Try original locator
   - Check element visibility
   - Validate element state

2. **Healing Strategies**
   If original locator fails:
   - Apply each healing strategy in sequence
   - Store successful alternatives
   - Update locator mapping

3. **Learning Mechanism**
   - Record successful healing attempts
   - Build knowledge base
   - Improve future attempts

## Using Auto-Healing in Tests

### 1. Basic Usage

```javascript
// In page objects
class LoginPage {
    async enterUsername(username) {
        const usernameField = await global.autoHeal.findElement(
            this.page, 
            '#username'
        );
        await usernameField.fill(username);
    }
}
```

### 2. Advanced Configuration

```javascript
// In setup/hooks.js
BeforeAll(async function () {
    global.autoHeal = new AutoHealingLocator({
        maxAttempts: 3,
        aiSimilarityThreshold: 0.8,
        fuzzyMatchThreshold: 0.7,
        healingStrategies: [
            'dynamicId',
            'ariaLabel',
            'textContent'
        ]
    });
});
```

### 3. Healing Strategies

1. **Dynamic ID Handling**
   - Removes dynamic parts of IDs
   - Matches pattern-based IDs
   ```javascript
   // Original: #user_123_input
   // Healed: #user_*_input
   ```

2. **Aria Label Matching**
   - Uses aria-label attributes
   - Matches accessibility text
   ```javascript
   // Original: #username
   // Healed: [aria-label="Username input"]
   ```

3. **Text Content Matching**
   - Uses visible text
   - Supports partial matches
   ```javascript
   // Original: .submit-button
   // Healed: text="Submit"
   ```

4. **Nearest Neighbor**
   - Uses nearby elements
   - Spatial relationships
   ```javascript
   // Original: #password
   // Healed: :near(text="Password")
   ```

## Excel Auto-Healing

### 1. Column Mapping

```javascript
// In test code
const excelManager = new ExcelManager();
await excelManager.readExcelWithHealing(filePath);
```

### 2. Header Recognition

```javascript
// Configure expected headers
excelManager.setExpectedHeaders('Sheet1', [
    'firstName',
    'lastName',
    'email'
]);
```

## Monitoring and Reporting

### 1. Healing Reports

```bash
# Generate healing report
npm run report
```

Report includes:
- Healing success rate
- Most used strategies
- Failed locators
- Suggested improvements

### 2. Real-time Monitoring

```javascript
// Subscribe to healing events
autoHeal.on('healingAttempted', (data) => {
    console.log(`Healing attempt for ${data.originalLocator}`);
});
```

## Best Practices

1. **Locator Priority**
   ```javascript
   // Preferred order:
   // 1. data-testid
   // 2. aria-label
   // 3. text content
   // 4. CSS selectors
   ```

2. **Healing Configuration**
   - Start with default settings
   - Adjust thresholds based on results
   - Monitor healing statistics

3. **Maintenance**
   - Review healing reports regularly
   - Update original locators
   - Maintain healing knowledge base

4. **Performance Optimization**
   - Cache healed locators
   - Set appropriate timeouts
   - Limit healing attempts
