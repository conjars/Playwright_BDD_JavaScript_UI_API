# CI/CD Configuration

This project includes CI/CD pipeline configurations for both GitHub Actions and Jenkins.

## GitHub Actions Pipeline

Located in `.github/workflows/playwright-tests.yml`, this pipeline:

1. **Triggers on**:
   - Push to main/master/develop branches
   - Pull requests to main/master/develop branches
   - Daily at midnight UTC

2. **Features**:
   - Runs on Ubuntu latest
   - Uses Node.js 20.x
   - Sets up Oracle database in container
   - Runs tests in headless Chrome
   - Generates and publishes test reports
   - Deploys results to GitHub Pages
   - Sends Slack notifications
   - Includes deployment stage for production

3. **Environment Variables**:
   - Configured in the workflow file
   - Sensitive data stored in GitHub Secrets

## Jenkins Pipeline

Located in `Jenkinsfile`, this pipeline:

1. **Triggers**:
   - Daily at midnight
   - Manual triggers
   - SCM polling

2. **Features**:
   - Flexible agent configuration
   - Oracle database in Docker container
   - Credential management
   - Test execution in headless Chrome
   - Allure report generation
   - Slack notifications
   - Workspace cleanup
   - Production deployment stage

3. **Required Jenkins Plugins**:
   - NodeJS Plugin
   - Docker Pipeline
   - Credentials Plugin
   - Allure Jenkins Plugin
   - Slack Notification Plugin
   - Timestamper
   - AnsiColor

4. **Required Jenkins Credentials**:
   - oracle-db-credentials (username/password)
   - api-credentials (username/password)
   - slack-webhook-url (string)
   - api-base-url (string)

## Environment Configuration

Both pipelines require:
1. Oracle database credentials
2. API configuration
3. Slack webhook URL
4. Node.js environment variables

## Setup Instructions

### GitHub Actions
1. Add required secrets in GitHub repository settings:
   - `SLACK_WEBHOOK_URL`
   - Other sensitive environment variables

### Jenkins
1. Install required plugins
2. Add credentials in Jenkins credentials store
3. Configure NodeJS installation
4. Create Jenkins pipeline job using the Jenkinsfile

## Reports

Test reports are generated in multiple formats:
- Allure Report
- Cucumber HTML Report
- JSON Report

## Notifications

Both pipelines include Slack notifications for:
- Build status
- Test results
- Deployment status
