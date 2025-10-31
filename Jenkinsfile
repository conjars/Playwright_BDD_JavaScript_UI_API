pipeline {
    agent any

    environment {
        NODE_VERSION = '20.x'
        BROWSER = 'chrome-headless'
        ENV = 'staging'
        ORACLE_CREDS = credentials('oracle-db-credentials')
        API_CREDS = credentials('api-credentials')
        SLACK_WEBHOOK = credentials('slack-webhook-url')
    }

    options {
        timeout(time: 1, unit: 'HOURS')
        ansiColor('xterm')
        timestamps()
    }

    triggers {
        cron('0 0 * * *') // Run daily at midnight
    }

    stages {
        stage('Setup') {
            steps {
                // Clean workspace
                cleanWs()
                
                // Checkout code
                checkout scm
                
                // Setup Node.js
                nodejs(nodeJSInstallationName: 'NodeJS 20.x') {
                    sh '''
                        npm ci
                        npx playwright install --with-deps chromium
                    '''
                }
                
                // Create environment file
                withCredentials([
                    usernamePassword(credentialsId: 'oracle-db-credentials', usernameVariable: 'DB_USER', passwordVariable: 'DB_PASS'),
                    string(credentialsId: 'api-base-url', variable: 'API_URL')
                ]) {
                    sh '''
                        echo "ORACLE_USER=$DB_USER" > .env
                        echo "ORACLE_PASSWORD=$DB_PASS" >> .env
                        echo "ORACLE_CONNECT_STRING=localhost:1521/XEPDB1" >> .env
                        echo "API_BASE_URL=$API_URL" >> .env
                    '''
                }
            }
        }

        stage('Start Oracle Container') {
            steps {
                sh '''
                    docker run -d \\
                        --name oracle-test-db \\
                        -p 1521:1521 \\
                        -e ORACLE_PASSWORD=${ORACLE_CREDS_PSW} \\
                        gvenzl/oracle-xe:21-slim
                    
                    # Wait for Oracle to be ready
                    docker exec oracle-test-db healthcheck.sh
                '''
            }
        }

        stage('Run Tests') {
            steps {
                nodejs(nodeJSInstallationName: 'NodeJS 20.x') {
                    sh 'NODE_OPTIONS=--experimental-json-modules npm run test:chrome-headless'
                }
            }
            post {
                always {
                    // Generate and archive test reports
                    sh 'npm run report:allure'
                    archiveArtifacts artifacts: 'allure-report/**, reports/**, cucumber_report.json', fingerprint: true
                    
                    // Publish Allure Report
                    allure([
                        includeProperties: false,
                        jdk: '',
                        properties: [],
                        reportBuildPolicy: 'ALWAYS',
                        results: [[path: 'allure-results']]
                    ])
                }
            }
        }

        stage('Deploy') {
            when {
                branch 'main'
            }
            steps {
                echo 'Deploying to production...'
                // Add your deployment steps here
            }
        }
    }

    post {
        always {
            // Clean up Oracle container
            sh 'docker rm -f oracle-test-db || true'
            
            // Send Slack notification
            script {
                def color = currentBuild.currentResult == 'SUCCESS' ? 'good' : 'danger'
                def message = "Build ${currentBuild.currentResult}: Job ${env.JOB_NAME} build ${env.BUILD_NUMBER}\\n" +
                            "More info at: ${env.BUILD_URL}"
                
                slackSend(
                    color: color,
                    message: message,
                    webhook: SLACK_WEBHOOK
                )
            }
            
            // Clean workspace
            cleanWs()
        }
    }
}
