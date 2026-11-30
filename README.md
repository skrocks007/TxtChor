<p align="center">
  <img src="frontend/public/android-chrome-192x192.png" alt="TxtChor logo" width="112" height="112" />
</p>

<h1 align="center">TxtChor</h1>

<p align="center">
  <strong>A privacy-first, self-hosted PDF and text processing suite.</strong>
</p>

<p align="center">
  Work with documents in your browser, with server-side processing available for advanced tasks.
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-GPL%20v3.0-00E5BE.svg?style=flat-square" alt="GPL v3.0 license" /></a>
  <a href="https://react.dev"><img src="https://img.shields.io/badge/React-19.x-61DAFB.svg?style=flat-square&logo=react&logoColor=black" alt="React 19" /></a>
  <a href="https://www.typescriptlang.org"><img src="https://img.shields.io/badge/TypeScript-5.x-3178C6.svg?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5" /></a>
  <a href="https://vite.dev"><img src="https://img.shields.io/badge/Vite-7.x-646CFF.svg?style=flat-square&logo=vite&logoColor=white" alt="Vite 7" /></a>
  <a href="https://spring.io/projects/spring-boot"><img src="https://img.shields.io/badge/Spring%20Boot-3.x-6DB33F.svg?style=flat-square&logo=springboot&logoColor=white" alt="Spring Boot 3" /></a>
  <a href="https://www.docker.com"><img src="https://img.shields.io/badge/Docker-Ready-2496ED.svg?style=flat-square&logo=docker&logoColor=white" alt="Docker-ready" /></a>
  <img src="https://img.shields.io/badge/Theme-Obsidian%20Glass-10141D.svg?style=flat-square" alt="Obsidian Glass theme" />
  <img src="https://img.shields.io/badge/Contributions-Welcome-brightgreen.svg?style=flat-square" alt="Contributions welcome" />
</p>

<p align="center">
  <a href="#overview">Overview</a> ·
  <a href="#highlights">Highlights</a> ·
  <a href="#tools">Tools</a> ·
  <a href="#getting-started">Getting started</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#configuration">Configuration</a> ·
  <a href="#deployment">Deployment</a> ·
  <a href="#contributing">Contributing</a> ·
  <a href="#license">License</a>
</p>

---

## Overview

**TxtChor** is a self-hosted web application for PDF manipulation and text workflows. It uses a hybrid, client-first architecture: many everyday document operations run directly in the browser, while selected compute-intensive tasks—such as OCR, certificate-based signing, and advanced conversions—are handled by the backend.

The interface uses an **Obsidian-inspired dark glass design** with document previews, practical workflows, and keyboard-driven navigation. Run TxtChor locally or deploy it to a server using Docker Compose.

### Why TxtChor?

- **Privacy-focused processing:** Many document operations run locally in your browser, so files do not need to be uploaded for those tasks.
- **Fast document workflows:** Browser-based processing supports operations such as merging, splitting, reordering, rotating, and watermarking PDFs.
- **Broad toolkit:** Tools cover document organization, editing, OCR, security, signatures, and format conversion.
- **Keyboard-friendly navigation:** Use the command palette with `Ctrl + K` to find tools and actions.
- **Self-hosted deployment:** Run the application on your own machine, server, VPS, or home lab.
- **Offline-ready frontend:** The application includes Progressive Web App (PWA) support.

> **Privacy note:** Local browser processing and backend processing are different. Tasks identified as server-accelerated send the relevant document data to your configured TxtChor backend. Review your deployment and access controls before handling confidential documents.

## Highlights

| Assemble and organize | Edit and extract | Protect and sign |
|---|---|---|
| Merge and split PDFs | Edit PDF text | Password-protect PDFs |
| Reorder and rotate pages | OCR and searchable PDFs | Redact sensitive content |
| Crop, resize, and remove pages | Extract text and images | Sanitize document metadata |
| Create multi-page layouts | Compare PDFs | Sign and verify documents |

| Convert and export | Automate and navigate | Personalize |
|---|---|---|
| Images to PDF | Command palette (`Ctrl + K`) | Dark glass interface |
| PDF pages to images | Batch workflows | Multi-language interface |
| Export to Office formats | PWA support | Document previews |

## Tools

The following catalog describes the tools included in TxtChor and their processing modes.

### 1. Document assembly and layout

| Tool | Description | Processing |
|---|---|---|
| **Merge PDFs** | Combine multiple PDF files in a chosen order using drag-and-drop. | Browser (local) |
| **Split and extract** | Extract page ranges (for example, `1-4, 8, 12-end`), split into individual pages, or split by size. | Browser (local) |
| **Reorganize pages** | Rearrange, duplicate, or delete pages in a visual grid. | Browser (local) |
| **Rotate pages** | Rotate selected pages or an entire document by 90°, 180°, or 270°. | Browser (local) |
| **Remove pages** | Delete unwanted pages from a PDF. | Browser (local) |
| **Multi-page layout (N-Up)** | Place multiple PDF pages on one sheet, such as 2-up or 4-up layouts. | Browser (local) |
| **Scale and resize** | Standardize page dimensions to A4, Letter, A3, Legal, and other sizes. | Browser (local) |
| **Crop margins** | Trim whitespace and adjust page boundaries. | Browser (local) |
| **Single continuous page** | Combine multi-page content into one continuous vertical page. | Browser (local) |
| **Remove blank pages** | Detect and remove blank scanned pages using pixel-density checks. | Hybrid / server |

### 2. PDF editing, OCR, and analysis

| Tool | Description | Processing |
|---|---|---|
| **PDF text editor** | Edit text inline, replace content, format typography, and insert shapes. | Browser (local) |
| **OCR and searchable PDF** | Recognize text in scanned documents and create searchable PDFs. | Server-accelerated |
| **Text extraction** | Extract text, calculate word and character counts, and export to Markdown or JSON. | Browser (local) |
| **Auto-rename PDF** | Use document headings, dates, and title metadata to suggest filenames. | Browser (local) |
| **Compare PDFs** | Compare documents with a visual and structural difference viewer. | Browser (local) |

### 3. Security, privacy, and document integrity

| Tool | Description | Processing |
|---|---|---|
| **Password protection** | Apply 128-bit or 256-bit AES encryption and configure document permissions. | Browser (local) |
| **Unlock PDF** | Remove password protection or restrictions from documents you are authorized to access. | Browser (local) |
| **Redact and censor** | Permanently remove selected sensitive content from a document. | Browser (local) |
| **Sanitize PDF** | Remove hidden metadata, author information, and unreferenced objects. | Browser (local) |
| **Flatten forms** | Convert form fields, checkboxes, annotations, and calculations into static page content. | Browser (local) |
| **JavaScript audit** | Inspect and remove embedded PDF JavaScript. | Browser (local) |
| **Repair PDF** | Rebuild damaged PDF structures and attempt to recover readable content. | Server-accelerated |

### 4. Annotation, stamps, and signatures

| Tool | Description | Processing |
|---|---|---|
| **Draw signature** | Create a signature using an interactive drawing canvas. | Browser (local) |
| **Certificate signing** | Sign documents using PKCS#12 / PFX digital certificates. | Server-accelerated |
| **Verify signatures** | Inspect digital certificates, timestamps, and signature validity. | Server-accelerated |
| **Timestamp PDF** | Add RFC 3161-compliant cryptographic timestamps. | Server-accelerated |
| **Add watermark** | Add diagonal, centered, or repeating text watermarks. | Browser (local) |
| **Page numbering** | Add page numbers, `Page X of Y`, or Bates numbering. | Browser (local) |
| **Image and seal stamp** | Place logos, seals, or approval images on PDF pages. | Browser (local) |

### 5. Conversion and utilities

| Tool | Description | Processing |
|---|---|---|
| **Images to PDF** | Convert JPG, PNG, WebP, and TIFF images into PDF files. | Browser (local) |
| **PDF to images** | Render PDF pages as high-resolution PNG or JPEG files and package them in a ZIP archive. | Browser (local) |
| **Extract images** | Extract embedded raster images from a PDF. | Browser (local) |
| **Convert to Office formats** | Export PDF content to Word (`.docx`), HTML, Markdown, and CSV. | Server-accelerated |
| **Metadata editor** | View and edit document title, author, subject, keywords, and creator metadata. | Browser (local) |

## Getting started

### Option 1: Docker Compose (recommended)

**Prerequisite:** Install [Docker](https://docs.docker.com/get-docker/) with Docker Compose support.

1. Clone the repository:

   ```bash
   git clone https://github.com/skrocks007/TxtChor.git
   cd TxtChor
   ```

2. Start the application:

   ```bash
   docker compose up -d
   ```

3. Open the application:

   [http://localhost:8080](http://localhost:8080)

To stop the application:

```bash
docker compose down
```

### Option 2: Docker CLI

If you already have a built or published `txtchor:latest` image, run:

```bash
docker run -d \
  --name txtchor \
  --restart unless-stopped \
  -p 8080:8080 \
  -v txtchor_data:/app/data \
  txtchor:latest
```

Then visit [http://localhost:8080](http://localhost:8080).

### Option 3: Local development

#### Prerequisites

- **Node.js:** v20.x or v22.x
- **Java:** JDK 17 or JDK 21
- **npm**

#### Start the frontend

```bash
cd frontend
npm install
npm run dev
```

The Vite development server runs at [http://localhost:5173](http://localhost:5173).

#### Start the backend

In a separate terminal, from the repository root:

```bash
java -jar backend/TxtChor-backend.jar --server.port=8080
```

The Vite development server proxies `/api` requests to `http://localhost:8080`.

## Architecture

TxtChor separates the browser-based document experience from backend services. This allows supported operations to run locally while selected advanced tasks use server-side processing.

```mermaid
flowchart TD
    subgraph Client["Client browser — TxtChor SPA"]
        UI["React 19 + Mantine UI"]
        Search["Command palette — Ctrl + K"]
        Engine["Client PDF engine<br/>pdf-lib, PDF.js, Web Workers"]
        Cache["IndexedDB<br/>Session files and history"]
        UI --> Search
        UI --> Engine
        Engine --> Cache
    end

    subgraph Backend["TxtChor backend"]
        API["Spring Boot REST API<br/>Port 8080"]
        OCR["Tesseract OCR"]
        Security["Cryptography and security<br/>PKCS#12, OpenSSL, QPDF"]
        Convert["Conversion pipeline<br/>LibreOffice, Ghostscript"]
        API --> OCR
        API --> Security
        API --> Convert
    end

    UI -. "Server-side tasks" .-> API
```

### Technology stack

| Area | Technologies |
|---|---|
| Frontend | [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Vite](https://vite.dev/), [Mantine UI](https://mantine.dev/), [Tailwind CSS](https://tailwindcss.com/) |
| PDF and document engines | [`@cantoo/pdf-lib`](https://github.com/cantoo-scribe/pdf-lib), [`pdfjs-dist`](https://mozilla.github.io/pdf.js/), [`@embedpdf`](https://embedpdf.com/) |
| Backend | [Java 17/21](https://www.oracle.com/java/), [Spring Boot 3](https://spring.io/projects/spring-boot) |
| OCR and document processing | Tesseract OCR, LibreOffice, Ghostscript, OpenSSL, QPDF |
| Deployment | [Docker](https://www.docker.com/), [Docker Compose](https://docs.docker.com/compose/) |

## Configuration

Configure the application through environment variables in your Docker Compose configuration or `.env` file.

| Variable | Default | Description |
|---|---|---|
| `SERVER_PORT` | `8080` | Backend and application HTTP port. |
| `SECURITY_ENABLE_LOGIN` | `false` | Enables user authentication and multi-user login. |
| `SYSTEM_DEFAULTLOCALE` | `en-US` | Default interface locale. The application lists support for 40+ languages. |
| `INSTALL_BOOK_AND_ADVANCED_HTML_OPS` | `true` | Enables advanced conversion and layout operations. |
| `TESSDATA_PREFIX` | `/usr/share/tessdata` | Location of Tesseract OCR language data. |

> Change defaults as appropriate for your environment. In particular, do not expose an unauthenticated instance to an untrusted network.

## Deployment

For a public-facing deployment, place TxtChor behind a reverse proxy and configure HTTPS. The following is an example Nginx server block; adapt the domain and certificate configuration to your environment.

```nginx
server {
    listen 443 ssl http2;
    server_name pdf.yourdomain.com;

    client_max_body_size 500M;

    # Configure your TLS certificate and key here.
    # ssl_certificate     /path/to/fullchain.pem;
    # ssl_certificate_key /path/to/privkey.pem;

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
}
```

For additional deployment guidance—including systemd services, Traefik, Caddy, and persistent backups—see [DEPLOYMENT.md](DEPLOYMENT.md).

For development standards and engineering practices, see [PROTOCOL.md](PROTOCOL.md).

## Keyboard shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl + K` | Open the command palette |

## Contributing

Contributions, feature requests, and bug reports are welcome.

1. Fork the repository.
2. Create a feature branch:

   ```bash
   git checkout -b feature/your-feature
   ```

3. Commit your changes:

   ```bash
   git commit -m "feat: describe your change"
   ```

4. Push your branch:

   ```bash
   git push origin feature/your-feature
   ```

5. Open a pull request describing your changes.

## License

TxtChor is licensed under the **GNU General Public License v3.0**. See the [LICENSE](LICENSE) file for details.

---

<p align="center">
  Built with care for privacy, performance, and better document workflows.
</p>
