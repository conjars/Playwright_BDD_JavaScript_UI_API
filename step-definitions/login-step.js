import { Given, When, Then } from '@cucumber/cucumber';
import { LoginPage } from '../page-objects/login-page.js';

const loginPage = new LoginPage();

Given('I visit a login page', async function() {
    await loginPage.navigateToLoginScreen();
});

When('I fill the login form with valid credentials', async function() {
    await loginPage.submitLoginForm();
});

When('I fill the login form with {string} and {string}', async function(username, password) {
    await loginPage.submitLoginWithParameters(username, password);
});

Then('I should see the home page', async function() {
    await loginPage.assertUserIsLoggedIn();
});

Then('I wait for {int} seconds', async function(seconds) {
    await loginPage.pause(seconds * 1000);
});
