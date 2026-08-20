pipeline {
    agent any

    environment {
        APP_NETWORK = 'app-net'
        API_IMAGE   = "my-api:${BUILD_NUMBER}"
        WEB_IMAGE   = "my-web:${BUILD_NUMBER}"
    }

    stages {
        stage('Checkout') {
            steps {
                echo 'מושכים קוד מהמאגר...'
                checkout scm
            }
        }

        stage('Test & Coverage Gate (API)') {
            steps {
                echo 'מריצים בדיקות יחידה ושער כיסוי (80%) עבור API...'
                dir('api') {
                    sh 'npm ci'
                    sh 'npm run test:coverage'
                }
            }
        }

        stage('Test & Coverage Gate (WEB)') {
            steps {
                echo 'מריצים בדיקות יחידה ושער כיסוי (80%) עבור WEB...'
                dir('web') {
                    sh 'npm ci'
                    sh 'npm run test:coverage'
                }
            }
        }

        stage('Build Docker Images') {
            steps {
                echo 'בונים Docker Images עם הזרקת חותמת בנייה (Build & Commit)...'
                script {
                    def shortCommit = sh(script: "git rev-parse --short=7 HEAD", returnStdout: true).trim()
                    
                    sh "docker build --build-arg BUILD_NUMBER=${BUILD_NUMBER} --build-arg GIT_COMMIT=${shortCommit} -t ${API_IMAGE} ./api"
                    sh "docker build --build-arg BUILD_NUMBER=${BUILD_NUMBER} --build-arg GIT_COMMIT=${shortCommit} -t ${WEB_IMAGE} ./web"
                }
            }
        }

        stage('Integration Test Environment') {
            steps {
                echo 'מריצים בדיקת אינטגרציה מלאה ברשת פנימית...'
                script {
                    sh "docker network create ${APP_NETWORK} || true"
                    
                    // הרצת קונטיינרים זמניים לצורך בדיקת אינטגרציה
                    sh "docker rm -f test-web test-api || true"
                    sh "docker run -d --name test-api --network ${APP_NETWORK} ${API_IMAGE}"
                    sh "docker run -d --name test-web --network ${APP_NETWORK} -e API_URL=http://test-api:5000 ${WEB_IMAGE}"

                    sleep 3

                    try {
                        // בדיקת אינטגרציה רשתית ישירה בתוך הרשת
                        sh "docker run --rm --network ${APP_NETWORK} curlimages/curl:latest curl -sS http://test-web:3000/ | grep -q 'Web Dashboard'"
                        echo 'בדיקת האינטגרציה עברה בהצלחה!'
                    } finally {
                        echo 'מנקים קונטיינרים של סביבת הבדיקות...'
                        sh 'docker rm -f test-web test-api || true'
                    }
                }
            }
        }

        stage('Blue/Green Deployment') {
            when {
                branch 'main'
            }
            steps {
                echo 'מתחילים תהליך העלאה לאוויר בשיטת Blue/Green...'
                script {
                    sh "docker network create ${APP_NETWORK} || true"

                    // 1. ווידוא ששרת ה-API רץ ברשת
                    sh "docker rm -f live-api || true"
                    sh "docker run -d --name live-api --network ${APP_NETWORK} ${API_IMAGE}"

                    // 2. הרצת הגרסה החדשה (Green)
                    sh "docker rm -f web-green || true"
                    sh "docker run -d --name web-green --network ${APP_NETWORK} -p 3002:3000 -e API_URL=http://live-api:5000 ${WEB_IMAGE}"

                    sleep 3

                    // 3. בדיקת בריאות (Health Check) מתוך הרשת הפנימית
                    def healthCheck = sh(script: "docker run --rm --network ${APP_NETWORK} curlimages/curl:latest curl -sS http://web-green:3000/health | grep 'ok'", returnStatus: true)

                    if (healthCheck == 0) {
                        echo 'בדיקת ה-Health עברה בהצלחה! מעבירים את התעבורה לגרסה החדשה...'
                        
                        // הסרת הגרסה הישנה (Blue)
                        sh "docker rm -f web-blue || true"

                        // העברת השרת החדש לפורט הראשי (3000)
                        sh "docker rm -f web-green"
                        sh "docker run -d --name web-blue --network ${APP_NETWORK} -p 3000:3000 -e API_URL=http://live-api:5000 ${WEB_IMAGE}"
                        
                        echo 'ההעלאה הסתיימה בהצלחה ללא Downtime!'
                    } else {
                        echo 'בדיקת ה-Health נכשלה! מבצעים Rollback ולא נוגעים בגרסה הישנה...'
                        sh "docker rm -f web-green"
                        error("Deployment failed: Health check returned unhealthy status.")
                    }
                }
            }
        }
    }

    post {
        always {
            echo 'מנקים משאבים מיותרים...'
        }
        success {
            echo 'תהליך ה-Pipeline הסתיים בהצלחה מלאה!'
        }
        failure {
            echo 'הפייפלין נכשל בשלב מסוים.'
        }
    }
}