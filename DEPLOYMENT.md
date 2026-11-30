# TxtChor — Self-Hosting & Deployment Guide

This guide explains how to deploy **TxtChor** on your own server (Linux VPS, home server, Raspberry Pi, or dedicated server).

Unlike Stirling-PDF (which requires a 2GB+ container bundling Java, LibreOffice, Ghostscript, and Tesseract), **TxtChor** is designed with a lightweight hybrid architecture:
- **Zero Heavy Binaries:** No LibreOffice, Java JVM, or Ghostscript required.
- **Ultra-Lightweight:** Production Docker image is **<30MB** and server memory usage is **<50MB RAM**.
- **100% Client-Side Privacy:** Heavy document manipulation executes directly in the user's browser, preventing server CPU bottlenecks when multiple users process documents simultaneously.

---

## Method 1: Docker Compose (Recommended)

### Prerequisites
- Docker and Docker Compose installed on your server.

### 1-Command Startup
In the root directory of `TxtChor`, run:

```bash
docker compose up -d --build
```

- **Access URL:** `http://<your-server-ip>:8080/`
- **Stop Service:** `docker compose down`
- **View Logs:** `docker compose logs -f`

---

## Method 2: Direct Node.js Deployment with PM2 (Without Docker)

If your server runs Node.js directly (v18, v20, or v22+):

### 1. Install & Build
```bash
# Install dependencies
npm install

# Build production assets
npm run build
```

### 2. Serve with PM2
```bash
# Install PM2 and serve globally
npm install -g pm2 serve

# Start TxtChor daemon on port 8080
pm2 start "serve -s dist -l 8080" --name "txtchor"

# Enable start on server reboot
pm2 startup
pm2 save
```

---

## Method 3: Systemd Service (Ubuntu / Debian Linux)

Create a systemd service file `/etc/systemd/system/txtchor.service`:

```ini
[Unit]
Description=TxtChor PDF Suite
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/txtchor
ExecStart=/usr/bin/npx serve -s dist -l 8080
Restart=always
RestartSec=5
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl daemon-reload
sudo systemctl enable --now txtchor
```

---

## Domain & SSL Setup (Nginx Reverse Proxy)

To expose TxtChor with a domain (e.g. `pdf.yourdomain.com`) and free Let's Encrypt SSL:

```nginx
server {
    server_name pdf.yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # WebSockets support for live HMR/updates
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

Run Certbot to obtain free SSL certificates:
```bash
sudo certbot --nginx -d pdf.yourdomain.com
```

---

## Health Check & Verification

Test that your deployed service is healthy:
```bash
curl -I http://localhost:8080/
# HTTP/1.1 200 OK
```
