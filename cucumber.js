/**************************************************/

/**  
* @author Evernorth Automation Team
* @company Evernorth
* @framework UI-API-DB Automation Framework
* @description Comprehensive end-to-end test automation framework
*              for UI, API, and Database testing using Playwright,
*              Cucumber BDD, with auto-healing capabilities
*/

/**************************************************/

export default {
    default: {
        import: ['setup/assertions.js', 'setup/hooks.js', 'step-definitions/**/*.js'],
        format: ['json:cucumber_report.json', '@cucumber/pretty-formatter'],
        publishQuiet: true
    },
    allure: {
        import: ['setup/assertions.js', 'setup/hooks.js', 'step-definitions/**/*.js'],
        format: ['allure-cucumberjs', '@cucumber/pretty-formatter'],
        formatOptions: { targetDir: './allure-results' },
        publishQuiet: true
    }
};
