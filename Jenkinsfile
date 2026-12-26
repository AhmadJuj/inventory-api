pipeline {
    agent any

    options {
        disableConcurrentBuilds()
    }

    environment {
        CONTAINER = 'inventory-api'
        IMAGE = "inventory-api:${BUILD_NUMBER}"
    }

    // A failed stage stops the pipeline, so later stages are skipped.
    stages {
        stage('Install Dependencies') {
            steps {
                sh 'npm ci'
            }
        }
        stage('Test') {
            steps {
                sh 'npm test'
            }
        }
        stage('Build Docker Image') {
            steps {
                sh 'docker build -t "$IMAGE" .'
            }
        }
        stage('Deploy') {
            steps {
                sh '''
                    docker rm -f "$CONTAINER" || true
                    docker run -d --name "$CONTAINER" --restart unless-stopped -p 3000:3000 "$IMAGE"
                    curl --fail --silent --show-error --retry 10 --retry-delay 2 --retry-all-errors \
                        http://localhost:3000/health
                '''
            }
        }
    }
}
