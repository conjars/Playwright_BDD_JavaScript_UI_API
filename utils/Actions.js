/**************************************************/

/**  
* @author Evernorth Automation Team
* @company Evernorth
* @framework UI-API-DB Automation Framework
* @description Common reusable actions and utilities for UI automation
*/

/**************************************************/

import { faker } from '@faker-js/faker';
import { expect } from 'chai';

/**
 * Common Actions utility class for UI automation
 * Provides reusable functions for interactions, waits, and data generation
 */
export class Actions {
    constructor(page) {
        this.page = page;
        this.defaultTimeout = 30000;
        this.shortTimeout = 10000;
        this.longTimeout = 60000;
    }

    // ==================== RANDOM DATA GENERATION ====================

    /**
     * Generate random number within range
     * @param {number} min - Minimum value
     * @param {number} max - Maximum value
     * @returns {number} Random number
     */
    generateRandomNumber(min = 1, max = 100) {
        return faker.number.int({ min, max });
    }

    /**
     * Generate random amount with decimals
     * @param {number} min - Minimum amount
     * @param {number} max - Maximum amount
     * @param {number} decimals - Number of decimal places
     * @returns {string} Random amount
     */
    generateRandomAmount(min = 1, max = 10000, decimals = 2) {
        const amount = faker.number.float({ min, max, precision: Math.pow(10, -decimals) });
        return amount.toFixed(decimals);
    }

    /**
     * Generate random first name
     * @returns {string} Random first name
     */
    generateRandomFirstName() {
        return faker.person.firstName();
    }

    /**
     * Generate random last name
     * @returns {string} Random last name
     */
    generateRandomLastName() {
        return faker.person.lastName();
    }

    /**
     * Generate random full name
     * @returns {string} Random full name
     */
    generateRandomFullName() {
        return faker.person.fullName();
    }

    /**
     * Generate random email
     * @returns {string} Random email
     */
    generateRandomEmail() {
        return faker.internet.email().toLowerCase();
    }

    /**
     * Generate random phone number
     * @returns {string} Random phone number
     */
    generateRandomPhoneNumber() {
        return faker.phone.number('###-###-####');
    }

    /**
     * Generate random string
     * @param {number} length - Length of string
     * @returns {string} Random string
     */
    generateRandomString(length = 10) {
        return faker.string.alphanumeric(length);
    }

    /**
     * Get current date in specified format
     * @param {string} format - Date format (default: 'MM/DD/YYYY')
     * @returns {string} Formatted date
     */
    getCurrentDate(format = 'MM/DD/YYYY') {
        const date = new Date();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const year = date.getFullYear();
        
        return format
            .replace('MM', month)
            .replace('DD', day)
            .replace('YYYY', year);
    }

    /**
     * Get formatted date with offset
     * @param {number} daysOffset - Days to add/subtract from current date
     * @param {string} format - Date format
     * @returns {string} Formatted date
     */
    getFormattedDate(daysOffset = 0, format = 'MM/DD/YYYY') {
        const date = new Date();
        date.setDate(date.getDate() + daysOffset);
        
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const year = date.getFullYear();
        
        return format
            .replace('MM', month)
            .replace('DD', day)
            .replace('YYYY', year);
    }

    // ==================== DYNAMIC LOCATORS ====================

    /**
     * Build dynamic locator with text
     * @param {string} baseLocator - Base selector
     * @param {string} text - Text to search for
     * @returns {string} Dynamic locator
     */
    getDynamicLocatorByText(baseLocator, text) {
        return `${baseLocator}:has-text("${text}")`;
    }

    /**
     * Build dynamic locator by index
     * @param {string} baseLocator - Base selector
     * @param {number} index - Index of element
     * @returns {string} Dynamic locator
     */
    getDynamicLocatorByIndex(baseLocator, index) {
        return `${baseLocator} >> nth=${index}`;
    }

    /**
     * Build dynamic locator by attribute
     * @param {string} tagName - HTML tag name
     * @param {string} attribute - Attribute name
     * @param {string} value - Attribute value
     * @returns {string} Dynamic locator
     */
    getDynamicLocatorByAttribute(tagName, attribute, value) {
        return `${tagName}[${attribute}="${value}"]`;
    }

    // ==================== SMART WAITS ====================

    /**
     * Wait for element to be visible
     * @param {string} locator - Element locator
     * @param {number} timeout - Wait timeout
     * @returns {Promise<ElementHandle>} Element handle
     */
    async waitForElementVisible(locator, timeout = this.defaultTimeout) {
        await this.page.waitForSelector(locator, { state: 'visible', timeout });
        return this.page.locator(locator);
    }

    /**
     * Wait for element to be hidden
     * @param {string} locator - Element locator
     * @param {number} timeout - Wait timeout
     */
    async waitForElementHidden(locator, timeout = this.defaultTimeout) {
        await this.page.waitForSelector(locator, { state: 'hidden', timeout });
    }

    /**
     * Wait for element to be attached
     * @param {string} locator - Element locator
     * @param {number} timeout - Wait timeout
     */
    async waitForElementAttached(locator, timeout = this.defaultTimeout) {
        await this.page.waitForSelector(locator, { state: 'attached', timeout });
    }

    /**
     * Wait for element to be enabled
     * @param {string} locator - Element locator
     * @param {number} timeout - Wait timeout
     */
    async waitForElementEnabled(locator, timeout = this.defaultTimeout) {
        await this.page.locator(locator).waitFor({ state: 'visible', timeout });
        await expect(this.page.locator(locator)).toBeEnabled({ timeout });
    }

    /**
     * Wait for page load state
     * @param {string} state - Load state (load, domcontentloaded, networkidle)
     * @param {number} timeout - Wait timeout
     */
    async waitForPageLoad(state = 'networkidle', timeout = this.defaultTimeout) {
        await this.page.waitForLoadState(state, { timeout });
    }

    /**
     * Wait for specific time (use sparingly)
     * @param {number} milliseconds - Time to wait in milliseconds
     */
    async wait(milliseconds) {
        await this.page.waitForTimeout(milliseconds);
    }

    // ==================== CLICK ACTIONS ====================

    /**
     * Click on element with wait
     * @param {string} locator - Element locator
     * @param {number} timeout - Wait timeout
     */
    async click(locator, timeout = this.defaultTimeout) {
        await this.waitForElementVisible(locator, timeout);
        await this.page.locator(locator).click();
    }

    /**
     * Double click on element
     * @param {string} locator - Element locator
     * @param {number} timeout - Wait timeout
     */
    async doubleClick(locator, timeout = this.defaultTimeout) {
        await this.waitForElementVisible(locator, timeout);
        await this.page.locator(locator).dblclick();
    }

    /**
     * Right click on element
     * @param {string} locator - Element locator
     * @param {number} timeout - Wait timeout
     */
    async rightClick(locator, timeout = this.defaultTimeout) {
        await this.waitForElementVisible(locator, timeout);
        await this.page.locator(locator).click({ button: 'right' });
    }

    /**
     * Click using JavaScript
     * @param {string} locator - Element locator
     * @param {number} timeout - Wait timeout
     */
    async jsClick(locator, timeout = this.defaultTimeout) {
        await this.waitForElementVisible(locator, timeout);
        await this.page.locator(locator).evaluate(el => el.click());
    }

    /**
     * Force click (even if element is not visible)
     * @param {string} locator - Element locator
     */
    async forceClick(locator) {
        await this.page.locator(locator).click({ force: true });
    }

    // ==================== TEXT OPERATIONS ====================

    /**
     * Get text content of element
     * @param {string} locator - Element locator
     * @param {number} timeout - Wait timeout
     * @returns {Promise<string>} Text content
     */
    async getText(locator, timeout = this.defaultTimeout) {
        await this.waitForElementVisible(locator, timeout);
        return await this.page.locator(locator).textContent();
    }

    /**
     * Get inner text of element
     * @param {string} locator - Element locator
     * @param {number} timeout - Wait timeout
     * @returns {Promise<string>} Inner text
     */
    async getInnerText(locator, timeout = this.defaultTimeout) {
        await this.waitForElementVisible(locator, timeout);
        return await this.page.locator(locator).innerText();
    }

    /**
     * Type text into input field
     * @param {string} locator - Element locator
     * @param {string} text - Text to type
     * @param {number} timeout - Wait timeout
     */
    async type(locator, text, timeout = this.defaultTimeout) {
        await this.waitForElementVisible(locator, timeout);
        await this.page.locator(locator).fill(text);
    }

    /**
     * Type text slowly (character by character)
     * @param {string} locator - Element locator
     * @param {string} text - Text to type
     * @param {number} delay - Delay between keystrokes in ms
     * @param {number} timeout - Wait timeout
     */
    async typeSlowly(locator, text, delay = 100, timeout = this.defaultTimeout) {
        await this.waitForElementVisible(locator, timeout);
        await this.page.locator(locator).type(text, { delay });
    }

    /**
     * Clear input field
     * @param {string} locator - Element locator
     * @param {number} timeout - Wait timeout
     */
    async clear(locator, timeout = this.defaultTimeout) {
        await this.waitForElementVisible(locator, timeout);
        await this.page.locator(locator).clear();
    }

    // ==================== ATTRIBUTE OPERATIONS ====================

    /**
     * Get attribute value of element
     * @param {string} locator - Element locator
     * @param {string} attributeName - Attribute name
     * @param {number} timeout - Wait timeout
     * @returns {Promise<string>} Attribute value
     */
    async getAttributeValue(locator, attributeName, timeout = this.defaultTimeout) {
        await this.waitForElementVisible(locator, timeout);
        return await this.page.locator(locator).getAttribute(attributeName);
    }

    /**
     * Get input value
     * @param {string} locator - Element locator
     * @param {number} timeout - Wait timeout
     * @returns {Promise<string>} Input value
     */
    async getInputValue(locator, timeout = this.defaultTimeout) {
        await this.waitForElementVisible(locator, timeout);
        return await this.page.locator(locator).inputValue();
    }

    /**
     * Check if element has attribute
     * @param {string} locator - Element locator
     * @param {string} attributeName - Attribute name
     * @param {number} timeout - Wait timeout
     * @returns {Promise<boolean>} True if attribute exists
     */
    async hasAttribute(locator, attributeName, timeout = this.defaultTimeout) {
        await this.waitForElementVisible(locator, timeout);
        const value = await this.page.locator(locator).getAttribute(attributeName);
        return value !== null;
    }

    // ==================== DROPDOWN OPERATIONS ====================

    /**
     * Select dropdown by visible text
     * @param {string} locator - Dropdown locator
     * @param {string} text - Visible text to select
     * @param {number} timeout - Wait timeout
     */
    async selectDropdownByText(locator, text, timeout = this.defaultTimeout) {
        await this.waitForElementVisible(locator, timeout);
        await this.page.locator(locator).selectOption({ label: text });
    }

    /**
     * Select dropdown by value
     * @param {string} locator - Dropdown locator
     * @param {string} value - Value to select
     * @param {number} timeout - Wait timeout
     */
    async selectDropdownByValue(locator, value, timeout = this.defaultTimeout) {
        await this.waitForElementVisible(locator, timeout);
        await this.page.locator(locator).selectOption({ value });
    }

    /**
     * Select dropdown by index
     * @param {string} locator - Dropdown locator
     * @param {number} index - Index to select
     * @param {number} timeout - Wait timeout
     */
    async selectDropdownByIndex(locator, index, timeout = this.defaultTimeout) {
        await this.waitForElementVisible(locator, timeout);
        await this.page.locator(locator).selectOption({ index });
    }

    /**
     * Get selected dropdown option text
     * @param {string} locator - Dropdown locator
     * @param {number} timeout - Wait timeout
     * @returns {Promise<string>} Selected option text
     */
    async getSelectedDropdownText(locator, timeout = this.defaultTimeout) {
        await this.waitForElementVisible(locator, timeout);
        return await this.page.locator(`${locator} option:checked`).textContent();
    }

    /**
     * Get all dropdown options
     * @param {string} locator - Dropdown locator
     * @param {number} timeout - Wait timeout
     * @returns {Promise<Array<string>>} Array of option texts
     */
    async getAllDropdownOptions(locator, timeout = this.defaultTimeout) {
        await this.waitForElementVisible(locator, timeout);
        return await this.page.locator(`${locator} option`).allTextContents();
    }

    // ==================== WINDOW HANDLING ====================

    /**
     * Switch to new window/tab
     * @returns {Promise<Page>} New page object
     */
    async switchToNewWindow() {
        const [newPage] = await Promise.all([
            this.page.context().waitForEvent('page')
        ]);
        await newPage.waitForLoadState('domcontentloaded');
        return newPage;
    }

    /**
     * Get all open windows
     * @returns {Promise<Array<Page>>} Array of page objects
     */
    async getAllWindows() {
        return this.page.context().pages();
    }

    /**
     * Switch to window by index
     * @param {number} index - Window index
     * @returns {Page} Page object
     */
    async switchToWindowByIndex(index) {
        const pages = await this.getAllWindows();
        return pages[index];
    }

    /**
     * Close current window
     */
    async closeCurrentWindow() {
        await this.page.close();
    }

    /**
     * Get window count
     * @returns {Promise<number>} Number of open windows
     */
    async getWindowCount() {
        const pages = await this.getAllWindows();
        return pages.length;
    }

    // ==================== FRAME HANDLING ====================

    /**
     * Switch to frame by name or ID
     * @param {string} nameOrId - Frame name or ID
     * @returns {Promise<Frame>} Frame object
     */
    async switchToFrameByNameOrId(nameOrId) {
        return this.page.frame({ name: nameOrId });
    }

    /**
     * Switch to frame by selector
     * @param {string} frameLocator - Frame selector
     * @returns {FrameLocator} Frame locator object
     */
    async switchToFrameBySelector(frameLocator) {
        return this.page.frameLocator(frameLocator);
    }

    /**
     * Switch to parent frame
     * @returns {Page} Page object
     */
    async switchToParentFrame() {
        return this.page;
    }

    /**
     * Get frame count
     * @returns {number} Number of frames
     */
    async getFrameCount() {
        return this.page.frames().length;
    }

    // ==================== ALERT HANDLING ====================

    /**
     * Accept alert/confirm dialog
     */
    async acceptAlert() {
        this.page.once('dialog', async dialog => {
            await dialog.accept();
        });
    }

    /**
     * Dismiss alert/confirm dialog
     */
    async dismissAlert() {
        this.page.once('dialog', async dialog => {
            await dialog.dismiss();
        });
    }

    /**
     * Get alert text
     * @returns {Promise<string>} Alert message
     */
    async getAlertText() {
        return new Promise((resolve) => {
            this.page.once('dialog', async dialog => {
                resolve(dialog.message());
                await dialog.accept();
            });
        });
    }

    /**
     * Type in alert prompt
     * @param {string} text - Text to type in prompt
     */
    async typeInAlertPrompt(text) {
        this.page.once('dialog', async dialog => {
            await dialog.accept(text);
        });
    }

    // ==================== ADVANCED ACTIONS ====================

    /**
     * Hover over element
     * @param {string} locator - Element locator
     * @param {number} timeout - Wait timeout
     */
    async hover(locator, timeout = this.defaultTimeout) {
        await this.waitForElementVisible(locator, timeout);
        await this.page.locator(locator).hover();
    }

    /**
     * Drag and drop element
     * @param {string} sourceLocator - Source element locator
     * @param {string} targetLocator - Target element locator
     * @param {number} timeout - Wait timeout
     */
    async dragAndDrop(sourceLocator, targetLocator, timeout = this.defaultTimeout) {
        await this.waitForElementVisible(sourceLocator, timeout);
        await this.waitForElementVisible(targetLocator, timeout);
        await this.page.locator(sourceLocator).dragTo(this.page.locator(targetLocator));
    }

    /**
     * Scroll element into view
     * @param {string} locator - Element locator
     * @param {number} timeout - Wait timeout
     */
    async scrollIntoView(locator, timeout = this.defaultTimeout) {
        await this.waitForElementAttached(locator, timeout);
        await this.page.locator(locator).scrollIntoViewIfNeeded();
    }

    /**
     * Check checkbox
     * @param {string} locator - Checkbox locator
     * @param {number} timeout - Wait timeout
     */
    async check(locator, timeout = this.defaultTimeout) {
        await this.waitForElementVisible(locator, timeout);
        await this.page.locator(locator).check();
    }

    /**
     * Uncheck checkbox
     * @param {string} locator - Checkbox locator
     * @param {number} timeout - Wait timeout
     */
    async uncheck(locator, timeout = this.defaultTimeout) {
        await this.waitForElementVisible(locator, timeout);
        await this.page.locator(locator).uncheck();
    }

    /**
     * Check if element is visible
     * @param {string} locator - Element locator
     * @param {number} timeout - Wait timeout
     * @returns {Promise<boolean>} True if visible
     */
    async isVisible(locator, timeout = this.shortTimeout) {
        try {
            await this.page.locator(locator).waitFor({ state: 'visible', timeout });
            return true;
        } catch {
            return false;
        }
    }

    /**
     * Check if element is enabled
     * @param {string} locator - Element locator
     * @param {number} timeout - Wait timeout
     * @returns {Promise<boolean>} True if enabled
     */
    async isEnabled(locator, timeout = this.shortTimeout) {
        try {
            await this.waitForElementVisible(locator, timeout);
            return await this.page.locator(locator).isEnabled();
        } catch {
            return false;
        }
    }

    /**
     * Check if element is checked
     * @param {string} locator - Element locator
     * @param {number} timeout - Wait timeout
     * @returns {Promise<boolean>} True if checked
     */
    async isChecked(locator, timeout = this.shortTimeout) {
        try {
            await this.waitForElementVisible(locator, timeout);
            return await this.page.locator(locator).isChecked();
        } catch {
            return false;
        }
    }

    /**
     * Get element count
     * @param {string} locator - Element locator
     * @returns {Promise<number>} Number of elements
     */
    async getElementCount(locator) {
        return await this.page.locator(locator).count();
    }

    /**
     * Press keyboard key
     * @param {string} key - Key to press (e.g., 'Enter', 'Escape', 'Tab')
     */
    async pressKey(key) {
        await this.page.keyboard.press(key);
    }

    /**
     * Upload file
     * @param {string} locator - File input locator
     * @param {string} filePath - Path to file
     * @param {number} timeout - Wait timeout
     */
    async uploadFile(locator, filePath, timeout = this.defaultTimeout) {
        await this.waitForElementAttached(locator, timeout);
        await this.page.locator(locator).setInputFiles(filePath);
    }

    /**
     * Take screenshot of element
     * @param {string} locator - Element locator
     * @param {string} path - Screenshot path
     * @param {number} timeout - Wait timeout
     */
    async takeElementScreenshot(locator, path, timeout = this.defaultTimeout) {
        await this.waitForElementVisible(locator, timeout);
        await this.page.locator(locator).screenshot({ path });
    }
}

export default Actions;
