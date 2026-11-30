# Task Manager: MERN App Deployed on AWS EC2

A small MERN (MongoDB, Express, React, Node.js) CRUD app, deployed by hand to an AWS EC2 server with Nginx, PM2 and HTTPS.

**Live demo:** https://ferdous-tasks.duckdns.org

> The application code is deliberately minimal. The point of this project is the **deployment and infrastructure work**: setting up and hardening a Linux server, serving the app through Nginx, and securing it with SSL.

![App screenshot](docs/app-screenshot.png)

## Architecture

```
Browser
   |  HTTPS (443)
   v
DuckDNS name  --->  AWS Elastic IP  --->  EC2 instance (Ubuntu 24.04)
                                              |
                                           [ Nginx ]
                                              |-- serves --> React build (static files)
                                              |-- proxies /api/* --> Node/Express :5000 (kept alive by PM2)
                                                                          |
                                                                          v
                                                                   MongoDB Atlas (free M0)
```

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React (Vite) |
| Backend | Node.js 22, Express, Mongoose |
| Database | MongoDB Atlas (M0 free tier) |
| Server | AWS EC2 (t3.micro), Ubuntu 24.04 LTS, Elastic IP |
| Web server | Nginx (static files + reverse proxy) |
| Process manager | PM2 (auto-restart, starts on boot) |
| SSL | Let's Encrypt via Certbot, auto-renewing |
| DNS | DuckDNS (free subdomain) |

## What the app does

Add, complete and delete tasks. The React frontend calls a REST API, and the API stores tasks in MongoDB.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/tasks` | List all tasks |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update a task (for example, mark it complete) |
| DELETE | `/api/tasks/:id` | Delete a task |
| GET | `/api/health` | Health check, used while troubleshooting |

## Run it locally

You need Node.js 22 and a MongoDB connection string (a free Atlas cluster works).

```bash
# Backend
cd backend
npm install
cp .env.example .env     # then edit .env and set MONGO_URI
npm run dev

# Frontend (second terminal)
cd frontend
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`). The Vite dev server proxies `/api` to the backend on port 5000.

## How it was deployed

1. **Launched an EC2 instance** (Ubuntu 24.04, t3.micro) with a key pair and a security group allowing SSH, HTTP and HTTPS.
2. **Attached an Elastic IP** so the public address survives stop/start.
3. **Hardened the server:** system updates, UFW firewall (SSH, 80, 443 only), fail2ban, key-only SSH login, root login disabled.
4. **Installed Node 22 and PM2.** Cloned the repo, created `.env` on the server with `chmod 600`, and started the API with PM2.
5. **Built the React app** and copied the static files to `/var/www/task-manager`.
6. **Configured Nginx** to serve the static files and proxy `/api/` to the Node process.
7. **Pointed a DuckDNS name** at the Elastic IP.
8. **Issued an SSL certificate** with Certbot, redirected HTTP to HTTPS, and confirmed automatic renewal with `certbot renew --dry-run`.
9. **Rebooted the server** to confirm PM2 and Nginx come back without manual steps.

### Nginx config (core parts)

```nginx
server {
    listen 80;
    server_name ferdous-tasks.duckdns.org;

    root /var/www/task-manager;
    index index.html;

    location /api/ {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        try_files $uri /index.html;   # lets React Router handle client-side routes
    }
}
```

Certbot adds the HTTPS server block and redirect on top of this.

## Security measures

- AWS security group limits SSH to my IP; only ports 80 and 443 are open to the world
- UFW firewall on the server as a second layer
- SSH key authentication only, with password login disabled
- fail2ban bans IPs that repeatedly fail to log in
- Secrets stay in `.env` (`chmod 600`) and are never committed; only `.env.example` is in the repo
- HTTPS enforced, with automatic certificate renewal
- IAM user for daily AWS work instead of the root account
- Billing alarm set in CloudWatch

## Problems I ran into

- **MongoDB `querySrv ECONNREFUSED`.** The `mongodb+srv://` connection string needs an SRV DNS lookup, which failed on my network. Switching to the standard (non-SRV) connection string avoided the lookup and fixed it.
- **Nginx `proxy_pass` and the trailing slash.** Ending `proxy_pass` with `/` makes Nginx strip the `/api/` prefix, so every API call returned 404. Removing the trailing slash passes the path through unchanged.
- **SSH key permissions on Windows.** OpenSSH refused the `.pem` file until I removed access for other users with `icacls`.
- **Serving from the home directory.** Nginx couldn't read files under `/home/ubuntu`, so I serve the build from `/var/www` instead.

## Known limitations

- Atlas network access is open to all IPs (`0.0.0.0/0`) for convenience. In production I would allow only the server's Elastic IP.
- No authentication, tests or pagination, since the app is intentionally minimal.
- Single server in a single availability zone, so there's no high availability.

## Roadmap

- [ ] Dockerize the backend and frontend (Dockerfile, docker-compose)
- [ ] CI/CD with GitHub Actions: deploy automatically on push to `main`
- [ ] Add automated tests to the pipeline
- [ ] Restrict Atlas access to the server IP
- [ ] Basic monitoring and alerting for the server

## Author

**Ferdous Ul Karim Riaz**
[GitHub](https://github.com/FerdousRIAZzz) · [LinkedIn](https://linkedin.com/in/ferdous-riaz)
