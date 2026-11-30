# TxtChor

**TxtChor** is a modern, privacy-first, self-hosted web application for PDF and text manipulation. Designed with an Obsidian Dark Glassmorphism theme, real-time client-side processing, zero server latency, and optional hybrid backend acceleration.

---

## 31 Complete PDF & Text Tools

### 1. Text & Analytics
- **Text Extractor & Analytics**: Extract text, compute word/character counts, calculate reading time, and export markdown/JSON.
- **Text to PDF**: Generate clean, multi-page formatted PDF documents from raw notes or text.
- **Document & Text Diff**: Side-by-side visual diff showing color-coded additions, deletions, and percentage variance.
- **OCR & Searchable PDF**: Optical character recognition to make scanned images fully searchable.
- **Auto Rename PDF**: Smart filename generation based on title metadata and header analysis.

### 2. Assemble & Organize
- **Merge PDFs**: Combine multiple PDFs into a single unified file with drag-and-drop reordering.
- **Split & Page Manager**: Extract page ranges (`1-3, 5`), burst into single pages, or visually reorder pages.
- **Rotate PDF**: Rotate pages clockwise or counter-clockwise (90°, 180°, 270°).
- **Remove Pages**: Cleanly delete selected pages or page ranges from any document.
- **Multi-Page Layout (N-Up)**: Impose multiple pages onto single sheets (2-up, 4-up) for handouts.
- **Scale & Resize Pages**: Standardize non-uniform page sizes into A4, Letter, A3, Legal, or Ledger.
- **Crop Margins**: Trim white borders and margins for clean e-reader reading.
- **PDF to Single Page**: Stitch all pages into one continuous vertical roll canvas.
- **Remove Blank Pages**: Detect and eliminate accidental blank scanner pages automatically.

### 3. Security & Protect
- **Protect PDF (Password)**: Apply standard password encryption to secure documents.
- **Unlock PDF**: Decrypt and remove security restrictions from password-protected files.
- **Flatten PDF**: Lock and merge interactive form fields, checkboxes, and notes into static page graphics.
- **Sanitize PDF**: Strip hidden metadata, author identities, scripts, and unreferenced objects.
- **Inspect JavaScript**: Security audit tool to detect and display embedded scripts and macros.
- **Redact & Censor**: Permanently black out sensitive areas, PII, and confidential zones.
- **Repair PDF**: Salvage corrupted PDFs by rebuilding broken cross-reference tables and object streams.

### 4. Mark & Number
- **Add Watermark**: Stamp diagonal or centered watermarks with customizable opacity, angle, and size.
- **Add Page Numbers**: Insert formatted pagination (e.g. `Page 1 of 12` or `1 / 12`) in headers or footers.
- **Add Image / Stamp**: Stamp logos, graphics, or approval stamps onto any page.
- **Sign Document**: Interactive signature draw pad and digital signature stamper.

### 5. Convert & Utilities
- **Images to PDF**: Batch convert JPG and PNG images into a single multi-page PDF.
- **PDF to Images**: High-resolution image export rendering every page into PNG (packaged in ZIP).
- **Metadata & Inspector**: Inspect deep PDF technical specifications and edit Title, Author, and Subject.
- **Compress & Optimize**: Clean object streams and reduce PDF file size for web and email.
- **Convert to Word & Formats**: Export to Microsoft Word (.docx), Markdown, semantic HTML, and CSV.
- **Extract Embedded Images**: Extract all graphics, figures, and photos from a PDF into a ZIP archive.

---

## Architecture & Privacy Guarantee

- **100% Client-Side Execution by Default**: Core document operations execute directly in the browser via `@cantoo/pdf-lib` and `pdfjs-dist`. Documents never leave the user's machine unless explicitly requesting server-side tools (like OCR).
- **Zero Heavy Native OS Dependencies**: Can be deployed as a static frontend container (<30MB) or alongside Stirling-PDF via the built-in reverse proxy bridge.
- **Command Palette (`Ctrl + K`)**: Instant keyboard search across all 31 tools.

---

## Deployment & Self-Hosting

### Quick Run with Docker
```bash
docker compose up -d
```
The application will be accessible at `http://localhost:3000`.

### Run Locally
```bash
npm install
npm run dev
```

For complete deployment options (Nginx, Docker, Systemd, PM2), see [DEPLOYMENT.md](DEPLOYMENT.md).  
For engineering protocol and standards, see [PROTOCOL.md](PROTOCOL.md).
