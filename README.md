# Inventory API

CSC418 Final Lab Exam
**Ahmad Wasim Judge, SP23-BSE-012**


A small Node.js and Express API that works out remaining stock. It is tested, built and deployed by CI/CD pipelines and monitored with Prometheus.

## Architecture

```text
 Developer --git push--> GitHub repo --> GitHub Actions: test, then build image
                             |
                             | Jenkins checks out the code
                             v
 +---------------------- AWS EC2 (Ubuntu 24.04) -----------------------+
 |  Jenkins :8080 --build and deploy--> Docker: inventory-api :3000    |
 |                                                  ^                  |
 |                                                  | /metrics         |
 |  node_exporter :9100 <--------- Prometheus :9090 + AppDown alert    |
 +---------------------------------------------------------------------+
```

Port 3000 is public. Ports 22, 8080 and 9090 accept only the owner's IP address. Port 9100 is not open.

## Endpoints

| Method | Path | Result |
|---|---|---|
| GET | `/health` | Shows that the application is running |
| POST | `/stock` | Returns `quantity - sold`, or HTTP 400 for invalid input |
| GET | `/metrics` | Default application metrics for Prometheus |

`quantity` and `sold` must be non-negative integers, and `sold` cannot be greater than `quantity`.

## Run it locally

Needs Node.js 24.

```bash
npm ci
npm test
npm start
```

With Docker:

```bash
docker build -t inventory-api .
docker run -d --name inventory-api -p 3000:3000 inventory-api
```

## curl examples

```bash
curl http://localhost:3000/health
# {"status":"ok","message":"Inventory API is running"}

curl -X POST http://localhost:3000/stock \
  -H "Content-Type: application/json" -d '{"quantity":100,"sold":30}'
# {"remaining":70}

curl -X POST http://localhost:3000/stock \
  -H "Content-Type: application/json" -d '{"quantity":10,"sold":20}'
# HTTP 400 {"error":"sold cannot be greater than quantity"}
```

## Pipelines

**GitHub Actions** (`.github/workflows/ci.yml`) runs on every push to `main`. It installs dependencies and runs the tests. The image build job needs the test job, so a failed test skips it.

**Jenkins** (`Jenkinsfile`) runs on the EC2 server:

1. **Install Dependencies**: `npm ci`
2. **Test**: `npm test`
3. **Build Docker Image**: tagged with the Jenkins build number
4. **Deploy**: replaces the container, then checks `/health` with retries

A failed stage skips the later ones, so a failing test leaves the running version alone. Builds are started through the Jenkins API because GitHub webhooks cannot reach the restricted port 8080.

## Server setup with Ansible

Copy `ansible/inventory.example.ini` to a private folder and fill in the server address. Keep the Jenkins password in a private variables file as `jenkins_admin_password`.

```bash
cd ansible
ansible-playbook -i ~/.inventory-lab/inventory.ini -e @~/.inventory-lab/secrets.yml setup.yml
ansible-playbook -i ~/.inventory-lab/inventory.ini monitoring.yml
```

- `setup.yml` installs Docker, Node.js, Java and Jenkins.
- `monitoring.yml` installs Prometheus and node_exporter as systemd services.

## Monitoring

Prometheus scrapes the application and node_exporter every 15 seconds. The `AppDown` alert fires when the application target has been down for 30 seconds.
