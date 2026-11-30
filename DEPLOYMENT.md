# TxtChor — Self-Hosting & Deployment Guide

This guide explains how to deploy **TxtChor** (Full Stirling-PDF Architecture with TxtChor Branding) on your own server (Linux VPS, home server, or cloud VM).

---

## Architecture Overview

TxtChor combines:
1. **Frontend**: Modern React 19 + TypeScript + Mantine UI + Tailwind CSS application located in `frontend/`.
2. **Backend**: Spring Boot Java application located in `app/` (with standalone compiled runtime in `backend/TxtChor-backend.jar`).
3. **Engine**: LibreOffice, Tesseract OCR, Ghostscript, OpenCV, and PDFBox providing over 60+ processing tools.

---

## Method 1: Docker Compose (1-Command Server Deployment)

The fastest and most reliable way to run TxtChor with all OCR and conversion dependencies pre-configured:

### 1. Start the Stack
```bash
docker compose up -d
```

### 2. Services Deployed
- **Web App**: Accessible at `http://<your-server-ip>:3000/` (or port 8080).
- **Persistent Data**: Configurations, pipeline, and logs are automatically stored in `./data/`.

### 3. Stop or Check Logs
```bash
# View live logs
docker compose logs -f

# Stop containers
docker compose down
```

---

## Method 2: Direct Host Run (Development / Local Server)

If you prefer running without Docker on your machine:

### 1. Start the Backend API Server
Ensure Java (21 or 24) is installed:
```bash
# From TxtChor root:
java -jar backend/TxtChor-backend.jar --server.port=8080
```
The backend REST API will be active at `http://localhost:8080/`.

### 2. Start the Frontend Server
In another terminal:
```bash
cd frontend
npm install
npx tsx scripts/setup-env.mts --core
node scripts/generate-og-metadata.mjs
npx vite --mode core --port 5173
```
Open [http://localhost:5173/](http://localhost:5173/) in your browser. All API requests are automatically proxied to `:8080`.

---

## Method 3: Systemd Service (Linux Server Daemon)

To keep TxtChor running continuously across server restarts:

Create `/etc/systemd/system/txtchor-backend.service`:
```ini
[Unit]
Description=TxtChor Backend Service
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/txtchor
ExecStart=/usr/bin/java -jar /var/www/txtchor/backend/TxtChor-backend.jar --server.port=8080
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl daemon-reload
sudo systemctl enable --now txtchor-backend
```

---

## Domain & HTTPS Setup (Nginx Reverse Proxy)

To map TxtChor to your domain with SSL:

```nginx
server {
    server_name pdf.yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        client_max_body_size 150M;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:8080/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        client_max_body_size 150M;
    }
}
```
Run `certbot --nginx -d pdf.yourdomain.com` for free Let's Encrypt SSL.
