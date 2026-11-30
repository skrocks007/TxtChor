# TxtChor — Modern PDF & Text Processing Suite

<p align="center">
  <strong>Private, fast, self-hosted PDF and text manipulation suite with modern Obsidian dark theme.</strong>
</p>

<p align="center">
  <img src="frontend/public/android-chrome-192x192.png" alt="TxtChor Logo" width="128" height="128" />
</p>

---

## Overview

**TxtChor** is a modern, privacy-first, self-hosted web application for PDF and text manipulation. Designed with an Obsidian Glassmorphism dark aesthetic, real-time client-side processing, zero server latency, and full server-side acceleration for heavy operations like OCR, digital signatures, and bulk conversions.

- **100% Private**: Client-side document processing where documents never leave your machine unless requesting server-side operations.
- **Complete PDF Suite**: Over 30 tools covering editing, merging, splitting, security, watermarking, redaction, and conversion.
- **Quick Navigation & Super Search (`Ctrl + K`)**: Instantly jump to any tool or action with keyboard shortcuts.
- **Self-Hosted & Docker-Ready**: One-command deployment via Docker Compose or native services.

---

## Features & Capabilities

### 1. Document Assembly & Layout
- **Merge PDFs**: Combine multiple PDFs into a single unified file with drag-and-drop reordering.
- **Split & Page Manager**: Extract page ranges, burst documents into single pages, or reorder pages.
- **Rotate & Scale**: Rotate pages in 90° increments, standardize non-uniform sizes (A4, Letter, A3, Legal).
- **Multi-Page Layout (N-Up)**: Impose multiple pages onto single sheets (2-up, 4-up) for booklets and handouts.
- **Crop & Trim**: Trim margins and white borders for clean reading.
- **Continuous Roll / Single Page**: Stitch multi-page documents into a continuous vertical roll.
- **Remove Blank Pages**: Detect and remove accidental blank scanner pages automatically.

### 2. PDF Text Editing & OCR
- **PDF Text Editor**: Edit, replace, and format text directly inside existing PDFs.
- **OCR & Searchable PDF**: Optical character recognition to convert scanned documents into searchable text.
- **Text Extraction & Analytics**: Extract clean text, word counts, character counts, and export to Markdown/JSON.
- **Auto Rename PDF**: Smart filename generation based on title metadata and header analysis.

### 3. Security, Privacy & Integrity
- **Password Protection**: Apply 128-bit / 256-bit AES encryption with password protection.
- **Unlock PDF**: Remove password locks and security restrictions from owned documents.
- **Redact & Censor**: Permanently sanitize and black out sensitive data and PII.
- **Sanitize PDF**: Strip hidden metadata, author identities, scripts, and unreferenced objects.
- **Flatten Forms**: Lock interactive forms, text fields, and annotations into static graphics.
- **JavaScript Inspection**: Audit embedded macros and scripts for security compliance.
- **Repair Damaged PDFs**: Rebuild corrupted cross-reference tables and broken object streams.

### 4. Annotation, Stamps & Signatures
- **Interactive Signature Draw Pad**: Draw and save personalized signatures.
- **Certificate Signatures**: Cryptographically sign PDFs with PKCS#12 / PFX digital certificates.
- **Watermarking**: Stamp diagonal or centered watermarks with custom opacity, angle, and text.
- **Page Numbers & Bate Stamping**: Add formatted pagination (`Page 1 of N`) across headers and footers.
- **Image Stamping**: Overlay stamps, logos, or approval seals onto any page.

### 5. Conversions & Extraction
- **Images to PDF**: Convert JPG, PNG, and WebP images into formatted multi-page PDFs.
- **PDF to Images**: High-resolution image export rendering every page into PNG (packaged in ZIP).
- **Extract Images**: Extract all embedded graphics, figures, and photos from a document.
- **Convert Formats**: Export PDFs to Microsoft Word (.docx), HTML, Markdown, and CSV.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend Framework** | React 19, TypeScript, Vite |
| **UI Components** | Mantine UI, Tailwind CSS, Lucide Icons |
| **PDF Engines** | `@cantoo/pdf-lib`, `pdfjs-dist`, `@embedpdf` |
| **Backend Runtime** | Java 17 / 21, Spring Boot (embedded standalone jar) |
| **Containerization** | Docker, Docker Compose, Alpine Linux |

---

## Quick Start

### Option 1: Docker Compose (Recommended for Self-Hosting)

Run the entire suite with a single command:

```bash
docker compose up -d
```

Open your browser at **`http://localhost:8080`**.

To stop the containers:
```bash
docker compose down
```

---

### Option 2: Local Development

#### 1. Frontend Dev Server
```bash
cd frontend
npm install
npm run dev
```
The frontend dev server runs at **`http://localhost:5173`**.

#### 2. Backend Server
```bash
# In the repository root
java -jar backend/TxtChor-backend.jar --server.port=8080
```
The Vite dev server automatically proxies `/api` requests to `http://localhost:8080`.

---

## Deployment & Production

For complete production deployment instructions including:
- Docker deployment with persistent volumes
- Systemd service configuration
- Nginx reverse proxy with SSL (Let's Encrypt)
- Performance tuning and environment variables

See [DEPLOYMENT.md](DEPLOYMENT.md).

For engineering protocol and guidelines, see [PROTOCOL.md](PROTOCOL.md).

---

## License

This project is open-source software licensed under the [GNU General Public License v3.0](LICENSE).
