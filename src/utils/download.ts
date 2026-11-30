import confetti from 'canvas-confetti';

/**
 * Triggers a direct browser file download for a Blob or Uint8Array.
 */
export function downloadFile(
  data: Uint8Array | Blob | string,
  filename: string,
  mimeType = 'application/pdf'
): void {
  let blob: Blob;

  if (data instanceof Blob) {
    blob = data;
  } else if (typeof data === 'string') {
    blob = new Blob([data], { type: mimeType });
  } else {
    // Cast to any to satisfy TS BlobPart with ArrayBufferLike
    blob = new Blob([data as any], { type: mimeType });
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  // Trigger celebration confetti
  try {
    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.85 },
      colors: ['#06B6D4', '#10B981', '#8B5CF6'],
    });
  } catch (e) {
    // ignore in environments without canvas
  }
}
