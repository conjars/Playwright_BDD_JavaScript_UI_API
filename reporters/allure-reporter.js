const reporter = require('@wdio/allure-reporter').default;

class AllureReporter {
    constructor() {
        reporter.addFeature('End-to-End Tests');
    }

    onBeforeScenario(scenario) {
        reporter.addStory(scenario.name);
    }

    onAfterScenario(scenario) {
        if (scenario.result.status === 'failed') {
            reporter.addAttachment('Screenshot', Buffer.from(scenario.attachment), 'image/png');
        }
    }

    onTestStepFinished(testStep) {
        if (testStep.result.status === 'passed') {
            reporter.addStep(testStep.text);
        } else if (testStep.result.status === 'failed') {
            reporter.addStep(testStep.text, {}, 'failed');
            if (testStep.attachments.length > 0) {
                reporter.addAttachment(
                    'Error',
                    testStep.result.error.stack,
                    'text/plain'
                );
            }
        }
    }
}

module.exports = AllureReporter;
