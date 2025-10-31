import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class AutoHealingLocator {
    constructor() {
        this.locatorMap = new Map();
        this.healingHistory = [];
        this.maxAttempts = 3;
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
        this.aiSimilarityThreshold = 0.8;
        this.fuzzyMatchThreshold = 0.7;
    }

    /**
     * Smart element location with auto-healing
     * @param {Page} page - Playwright page
     * @param {string} originalLocator - Original locator
     * @param {Object} options - Additional options
     * @returns {Promise<ElementHandle>} - Located element
     */
    async findElement(page, originalLocator, options = {}) {
        let element = null;
        let attempts = 0;
        let healedLocator = this.locatorMap.get(originalLocator) || originalLocator;

        while (attempts < this.maxAttempts) {
            try {
                element = await page.locator(healedLocator).first();
                const isVisible = await element.isVisible();
                
                if (isVisible) {
                    // Update locator map if healed locator worked
                    if (healedLocator !== originalLocator) {
                        this.locatorMap.set(originalLocator, healedLocator);
                        await this.saveHealingHistory(originalLocator, healedLocator);
                    }
                    return element;
                }
            } catch (error) {
                console.log(`Attempt ${attempts + 1} failed for locator: ${healedLocator}`);
            }

            // Try next healing strategy
            healedLocator = await this.heal(page, originalLocator, options);
            attempts++;
        }

        throw new Error(`Failed to locate element after ${this.maxAttempts} healing attempts`);
    }

    /**
     * Apply healing strategies
     * @param {Page} page - Playwright page
     * @param {string} originalLocator - Original locator
     * @param {Object} options - Additional options
     * @returns {Promise<string>} - Healed locator
     */
    async heal(page, originalLocator, options) {
        for (const strategy of this.healingStrategies) {
            try {
                const healed = await strategy.call(this, page, originalLocator, options);
                if (healed) {
                    return healed;
                }
            } catch (error) {
                console.log(`Healing strategy failed:`, error);
            }
        }
        return originalLocator;
    }

    /**
     * Try finding element by dynamic ID pattern
     */
    async tryDynamicId(page, originalLocator) {
        if (originalLocator.includes('id=')) {
            const idPattern = originalLocator.split('id=')[1];
            const elements = await page.$$(`[id*="${idPattern}"]`);
            if (elements.length === 1) {
                return `[id*="${idPattern}"]`;
            }
        }
        return null;
    }

    /**
     * Try finding element by aria-label
     */
    async tryAriaLabel(page, originalLocator, options) {
        const text = options.text || '';
        const elements = await page.$$(`[aria-label*="${text}"]`);
        if (elements.length === 1) {
            return `[aria-label*="${text}"]`;
        }
        return null;
    }

    /**
     * Try finding element by text content
     */
    async tryTextContent(page, originalLocator, options) {
        const text = options.text || '';
        const elements = await page.$$(`text="${text}"`);
        if (elements.length === 1) {
            return `text="${text}"`;
        }
        return null;
    }

    /**
     * Try finding element by nearest neighbor
     */
    async tryNearestNeighbor(page, originalLocator, options) {
        if (options.nearText) {
            return `text="${options.nearText}" >> nth=0`;
        }
        return null;
    }

    /**
     * Try finding element by CSS selector
     */
    async tryCssSelector(page, originalLocator) {
        if (originalLocator.startsWith('css=')) {
            const selector = originalLocator.replace('css=', '');
            try {
                const elements = await page.$$(selector);
                if (elements.length === 1) {
                    return selector;
                }
            } catch (error) {
                return null;
            }
        }
        return null;
    }

    /**
     * Save healing history
     */
    async saveHealingHistory(originalLocator, healedLocator) {
        this.healingHistory.push({
            timestamp: new Date().toISOString(),
            original: originalLocator,
            healed: healedLocator
        });

        await this.persistHealingData();
    }

    /**
     * Persist healing data to file
     */
    async persistHealingData() {
        const healingPath = path.join(process.cwd(), 'reports', 'healing-history.json');
        await fs.writeFile(
            healingPath,
            JSON.stringify(this.healingHistory, null, 2)
        );
    }
}

export { AutoHealingLocator };
