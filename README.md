<p align="center">
  <img src="frontend/public/android-chrome-192x192.png" alt="TxtChor Logo" width="120" height="120" />
</p>

<h1 align="center">TxtChor</h1>

<p align="center">
  <strong>Modern, Privacy-First, Self-Hosted PDF & Text Processing Suite</strong>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-GPL%20v3.0-00E5BE.svg?style=flat-square" alt="License: GPL v3.0" /></a>
  <a href="https://react.dev"><img src="https://img.shields.io/badge/React-19.x-61DAFB.svg?style=flat-square&logo=react&logoColor=black" alt="React 19" /></a>
  <a href="https://www.typescriptlang.org"><img src="https://img.shields.io/badge/TypeScript-5.x-3178C6.svg?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" /></a>
  <a href="https://vite.dev"><img src="https://img.shields.io/badge/Vite-7.x-646CFF.svg?style=flat-square&logo=vite&logoColor=white" alt="Vite" /></a>
  <a href="https://spring.io/projects/spring-boot"><img src="https://img.shields.io/badge/Spring%20Boot-3.x-6DB33F.svg?style=flat-square&logo=springboot&logoColor=white" alt="Spring Boot" /></a>
  <a href="https://www.docker.com"><img src="https://img.shields.io/badge/Docker-Ready-2496ED.svg?style=flat-square&logo=docker&logoColor=white" alt="Docker Ready" /></a>
  <img src="https://img.shields.io/badge/Theme-Obsidian%20Glass-10141D.svg?style=flat-square" alt="Obsidian Glass Theme" />
  <img src="https://img.shields.io/badge/PRs-Welcome-brightgreen.svg?style=flat-square" alt="PRs Welcome" />
</p>

<p align="center">
  <a href="#overview">Overview</a> •
  <a href="#key-features">Key Features</a> •
  <a href="#complete-tools-catalog">Tools Catalog</a> •
  <a href="#quick-start">Quick Start</a> •
  <a href="#architecture">Architecture</a> •
  <a href="#deployment">Deployment</a> •
  <a href="#configuration">Configuration</a> •
  <a href="#license">License</a>
</p>

---

## Overview

**TxtChor** is a powerful, privacy-first, fully self-hosted web application engineered for advanced PDF manipulation and text workflows. Built on a hybrid client-first architecture, TxtChor executes standard document manipulations directly inside your browser with near-zero latency, while delegating compute-heavy operations (OCR, digital certificate signing, and complex format conversions) to an integrated high-performance backend.

Wrapped in an **Obsidian Dark Glassmorphism** interface, TxtChor delivers the complete power of desktop document utilities into a self-hosted cloud portal—free of telemetry leaks, tracking, or file-size restrictions.

### Why TxtChor?

- 🔒 **100% Private & Air-Gapped Capable**: Documents are processed locally in your browser by default. Nothing leaves your machine without your explicit request.
- ⚡ **Zero-Latency Client Engine**: Operations like page reordering, merging, splitting, watermarking, and rotation happen in milliseconds using WebAssembly and WebWorkers.
- 🛠️ **30+ Production-Ready Tools**: Complete toolkit spanning editing, security, OCR, electronic signatures, and format interoperability.
- 🎨 **Obsidian Glassmorphism Aesthetic**: Sleek, eye-friendly dark design language with intuitive navigation and live thumbnail inspectors.
- ⌨️ **Super Search Command Palette (`Ctrl + K`)**: Instant keyboard navigation to jump between tools and document actions.
- 🐳 **One-Command Docker Deployment**: Ready to launch on any Linux server, VPS, or home lab with Docker Compose.

---

## Key Features

```
┌────────────────────────────────────────────────────────────────────────┐
│                               TxtChor                                  │
├───────────────────────┬────────────────────────┬───────────────────────┤
│  📄 Assemble & Layout │  ✏️ Edit & OCR         │  🛡️ Security & Privacy│
│  • Merge PDFs         │  • PDF Text Editor     │  • Password Encryption│
│  • Split & Reorder    │  • Searchable OCR      │  • Redact Sensitive   │
│  • Multi-Page N-Up    │  • Text Extraction     │  • Sanitize & Strip   │
│  • Scale, Crop, Trim  │  • Smart Auto-Rename   │  • Flatten Forms      │
├───────────────────────┼────────────────────────┼───────────────────────┤
│  ✍️ Sign & Annotate   │  🔄 Convert & Export   │  ⚡ Power Workflows   │
│  • Draw Signatures    │  • Images to PDF       │  • Super Search (⌘K)  │
│  • PKCS#12 Certs      │  • PDF to High-Res PNG │  • Batch Automation   │
│  • Watermark & Stamps │  • Word, HTML, CSV     │  • Offline PWA Ready  │
│  • Bate Page Numbers  │  • Extract Images      │  • Multi-Language UI  │
└───────────────────────┴────────────────────────┴───────────────────────┘
```

---

## Complete Tools Catalog

### 1. Document Assembly & Layout
| Tool | Description | Processing Mode |
|---|---|:---:|
| **Merge PDFs** | Combine multiple PDF files in any order with interactive page drag-and-drop. | Browser (Local) |
| **Split & Extract** | Extract specific page ranges (`1-4, 8, 12-end`), burst into individual pages, or split by size. | Browser (Local) |
| **Reorganize Pages** | Visual grid interface to rearrange, duplicate, or delete pages on the fly. | Browser (Local) |
| **Rotate Pages** | Rotate selected pages or whole documents in 90°, 180°, or 270° increments. | Browser (Local) |
| **Remove Pages** | Surgically delete unnecessary pages from any document. | Browser (Local) |
| **Multi-Page Layout (N-Up)** | Impose multiple pages (2-up, 4-up) onto single sheets for printing and booklets. | Browser (Local) |
| **Scale & Resize** | Standardize page dimensions to international paper sizes (A4, Letter, A3, Legal). | Browser (Local) |
| **Crop Margins** | Trim whitespace borders and customize bounding boxes for e-readers and mobile devices. | Browser (Local) |
| **Single Continuous Page** | Stitch multi-page documents into a continuous vertical scroll canvas. | Browser (Local) |
| **Remove Blank Pages** | Automatically detect and remove accidental blank scanner pages using pixel density checks. | Hybrid / Server |

### 2. PDF Text Editing, OCR & Analytics
| Tool | Description | Processing Mode |
|---|---|:---:|
| **PDF Text Editor** | Live inline text editing, replacement, typography formatting, and shape insertion. | Browser (Local) |
| **OCR & Searchable PDF** | High-accuracy Optical Character Recognition converting scans into searchable text. | Server-Accelerated |
| **Text Extraction** | Extract clean raw text, calculate word counts, character counts, and export to Markdown/JSON. | Browser (Local) |
| **Auto Rename PDF** | Analyze document headings, dates, and title metadata to automatically generate filenames. | Browser (Local) |
| **Compare PDFs** | Visual and structural diff viewer showing additions, deletions, and percentage variances. | Browser (Local) |

### 3. Security, Privacy & Integrity
| Tool | Description | Processing Mode |
|---|---|:---:|
| **Password Protection** | Apply standard 128-bit / 256-bit AES encryption and customize user/owner permissions. | Browser (Local) |
| **Unlock PDF** | Remove encryption passwords and permissions restrictions from documents you own. | Browser (Local) |
| **Redact & Censor** | Permanently remove sensitive PII, numbers, or confidential passages from the underlying stream. | Browser (Local) |
| **Sanitize PDF** | Strip hidden document metadata, author identities, history, and unreferenced objects. | Browser (Local) |
| **Flatten Forms** | Flatten interactive forms, checkboxes, annotations, and calculations into permanent graphics. | Browser (Local) |
| **JavaScript Audit** | Inspect, audit, and remove embedded scripts and potential macro exploits. | Browser (Local) |
| **Repair PDF** | Rebuild broken xref tables, re-index trailer dictionaries, and salvage damaged files. | Server-Accelerated |

### 4. Annotation, Stamps & Signatures
| Tool | Description | Processing Mode |
|---|---|:---:|
| **Draw Signature** | Interactive canvas draw pad to create, customize, and stamp personal signatures. | Browser (Local) |
| **Certificate Sign** | Cryptographically sign documents using PKCS#12 / PFX digital certificates. | Server-Accelerated |
| **Verify Signatures** | Inspect digital certificates, timestamp authorities (TSA), and cryptographic validity. | Server-Accelerated |
| **Timestamp PDF** | Attach RFC 3161 compliant cryptographic timestamps to freeze document state in time. | Server-Accelerated |
| **Add Watermark** | Stamp diagonal, centered, or repeating text watermarks with custom opacity and rotation. | Browser (Local) |
| **Page Numbering** | Insert automated pagination (`Page X of Y`, Bates numbering) across headers and footers. | Browser (Local) |
| **Image & Seal Stamp** | Place transparent logos, company seals, or approval badges onto pages with precision controls. | Browser (Local) |

### 5. Conversion & Utilities
| Tool | Description | Processing Mode |
|---|---|:---:|
| **Images to PDF** | Convert collections of JPG, PNG, WebP, and TIFF images into standardized PDFs. | Browser (Local) |
| **PDF to Images** | Render pages into high-resolution PNG or JPEG archives packaged into ZIP files. | Browser (Local) |
| **Extract Images** | Extract every embedded raster graphic and photograph stored inside a document. | Browser (Local) |
| **Convert to Office** | Export PDFs to Microsoft Word (.docx), HTML, Markdown, and CSV tables. | Server-Accelerated |
| **Metadata Editor** | View technical specifications and modify Title, Author, Subject, Keywords, and Creator tags. | Browser (Local) |

---

## Architecture

TxtChor employs a modern decoupled architecture that guarantees instant user feedback while supporting heavy server-side workloads:

```mermaid
flowchart TD
    subgraph Client["Client Browser (TxtChor SPA)"]
        UI["React 19 + Mantine UI\n(Obsidian Dark Glassmorphism)"]
        Search["Super Search (Ctrl+K)\nCommand Palette"]
        Engine["Client PDF Engine\n(@cantoo/pdf-lib, pdfjs-dist, WebWorkers)"]
        Cache["IndexedDB Storage\n(Session Files & History)"]
    end

    subgraph Backend["TxtChor Backend (Server / Docker)"]
        API["Spring Boot REST API Gateway\n(:8080)"]
        OCR["Tesseract OCR Engine\n(Multi-Language Packs)"]
        Crypto["Crypto & Security Services\n(PKCS#12, OpenSSL, QPDF)"]
        Conversion["Format Converter Pipeline\n(LibreOffice, Ghostscript)"]
    end

    UI --> Search
    UI --> Engine
    Engine --> Cache
    UI -. "Server-Side Tasks (OCR, Certs, Repair)" .-> API
    API --> OCR
    API --> Crypto
    API --> Conversion
```

---

## Quick Start

### 1. Run with Docker Compose (Recommended)

The easiest way to self-host TxtChor on your own server or local machine:

```bash
# Clone the repository
git clone https://github.com/<YOUR-USERNAME>/TxtChor.git
cd TxtChor

# Start the stack
docker compose up -d
```

Open your browser at **`http://localhost:8080`**.

To stop the containers:
```bash
docker compose down
```

---

### 2. Run with Docker CLI

```bash
docker run -d \
  -p 8080:8080 \
  -v txtchor_data:/app/data \
  --name txtchor \
  --restart unless-stopped \
  txtchor:latest
```

---

### 3. Local Development

#### Prerequisites
- **Node.js**: v20.x or v22.x
- **Java**: JDK 17 or JDK 21

#### Step 1: Start Frontend Dev Server
```bash
cd frontend
npm install
npm run dev
```
The frontend dev server runs at **`http://localhost:5173`**.

#### Step 2: Start Backend Server
In a separate terminal:
```bash
# From the repository root
java -jar backend/TxtChor-backend.jar --server.port=8080
```
The Vite dev server automatically proxies `/api` calls to `http://localhost:8080`.

---

## Configuration

TxtChor can be configured via environment variables in `docker-compose.yml` or your `.env` file:

| Variable | Default | Description |
|---|---|---|
| `SERVER_PORT` | `8080` | Backend and application HTTP port. |
| `SECURITY_ENABLE_LOGIN` | `false` | Enable user authentication and multi-user login. |
| `SYSTEM_DEFAULTLOCALE` | `en-US` | Default interface locale (supports 40+ languages). |
| `INSTALL_BOOK_AND_ADVANCED_HTML_OPS` | `true` | Enable advanced conversion and layout pipelines. |
| `TESSDATA_PREFIX` | `/usr/share/tessdata` | Path to OCR language training models. |

---

## Production Deployment

### Nginx Reverse Proxy with SSL

For public internet deployments with automatic HTTPS via Let's Encrypt:

```nginx
server {
    server_name pdf.yourdomain.com;

    client_max_body_size 500M;

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # WebSocket support
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }

    listen 443 ssl http2;
    # SSL certificate directives managed by certbot
}
```

For complete production documentation (including Systemd service files, Traefik, Caddy, and persistent backups), see [DEPLOYMENT.md](DEPLOYMENT.md).

For development standards and engineering practices, see [PROTOCOL.md](PROTOCOL.md).

---

## Tech Stack Summary

- **Frontend**: [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Vite](https://vite.dev/), [Mantine UI](https://mantine.dev/), [Tailwind CSS](https://tailwindcss.com/)
- **Document Engines**: [`@cantoo/pdf-lib`](https://github.com/cantoo-scribe/pdf-lib), [`pdfjs-dist`](https://mozilla.github.io/pdf.js/), [`@embedpdf`](https://embedpdf.com/)
- **Backend**: [Java 17/21](https://www.oracle.com/java/), [Spring Boot 3](https://spring.io/projects/spring-boot)
- **Deployment**: [Docker](https://www.docker.com/), [Docker Compose](https://docs.docker.com/compose/)

---

## Contributing

Contributions, feature requests, and bug reports are welcome!

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'feat: Add AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## License

This project is licensed under the [GNU General Public License v3.0](LICENSE).

---

<p align="center">
  Crafted with care for privacy, performance, and modern document workflows.
</p>
