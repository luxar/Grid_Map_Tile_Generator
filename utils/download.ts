/** Triggers a browser download of a blob. */
export const downloadBlob = (blob: Blob, fileName: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Give the browser time to start the download before releasing the URL
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/** File-system-safe base name for a map. */
export const safeFileName = (name: string, fallback = 'tilemap_grid') =>
  name.trim().replace(/[^a-z0-9_\-\s]/gi, '').replace(/\s+/g, '_') || fallback;
