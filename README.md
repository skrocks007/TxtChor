# TxtChor

**TxtChor** is a modern, privacy-first, self-hosted web application for PDF and text manipulation. Designed with a sleek obsidian glassmorphism theme, real-time client-side processing, and zero heavy native OS dependencies.

## Key Capabilities

- **Text Extraction & Analytics**: Extract text, count words/characters, estimate reading time, search occurrences, and export as plain text or JSON.
- **Merge PDFs**: Combine multiple documents with visual drag-and-drop file reordering.
- **Split & Page Manager**: Split by ranges (`1-3, 5`), extract single pages, or visually reorder, rotate, and delete pages.
- **Security & Protection**: Password protect/encrypt PDFs and unlock/decrypt existing documents.
- **Watermarking & Page Numbers**: Add custom angled text watermarks and formatted page numbers (Header/Footer).
- **Conversions**: Convert images (JPG/PNG) into PDFs, and export PDF pages as high-resolution images.
- **Document & Text Compare**: Visual side-by-side diff comparing text between two documents.

## Self-Hosting

TxtChor is designed for instant, lightweight self-hosting on your own server or VPS:
- **Zero Heavy Dependencies**: Runs directly on Node.js without requiring Java, LibreOffice, or Ghostscript.
- **Minimal Server Load**: Heavy document manipulations execute in the client's browser, keeping server CPU and RAM near idle.
- **Docker Support**: Single lightweight container (`docker compose up -d`).

For engineering guidelines, see [PROTOCOL.md](PROTOCOL.md).
