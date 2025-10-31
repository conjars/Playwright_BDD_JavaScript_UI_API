/**************************************************/

/**  
* @author Rajat Verma
* https://www.linkedin.com/in/rajat-v-3b0685128/
* https://github.com/rajatt95
* https://rajatt95.github.io/ 
*  
* Course: Automated Software Testing with Playwright (https://www.udemy.com/course/automated-software-testing-with-playwright/)
* Tutor: Kaniel Outis (https://www.udemy.com/user/shinoku911/)
*/

/**************************************************/

import config from '../config/ConfigManager.js';

class LoginPage {
  async navigateToLoginScreen() {
    // Go to the application using configured URL
    await page.goto(config.getBaseUrl());
  }

  async submitLoginForm(userType = 'standard') {
    // Get credentials from config
    const credentials = config.getUserCredentials(userType);
    
    // Login with configured credentials
    await page.fill('#user-name', credentials.username);
    await page.fill('#password', credentials.password);
    await page.click('#login-button');
  }

  async submitLoginWithParameters(username, password) {
    // Login with given credentials (Username and Password are coming from Feature file)
    await page.fill('#user-name', username)
    await page.fill('#password', password)
    await page.click('#login-button')
  }

  async assertUserIsLoggedIn() {
    // Assertion for an web element present on the Homepage (User comes at HomePage after successful login)
    await page.waitForSelector('.inventory_list')
  }

  async pause() {
    // Wait for 3 seconds
    await page.waitForTimeout(3000)
  }
}

export { LoginPage };
