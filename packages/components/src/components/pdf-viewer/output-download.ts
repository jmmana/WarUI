/** Saves the original file. */
import { downloadBlob } from '@warlockcode/warui-core/grid/export-output';
import type { PdfViewerBase } from './pdf-viewer-base.js';

/** The chosen name, the `File` name or the last part of the address. */
export function getDownloadName(host: PdfViewerBase): string {
  const { fileName, src } = host;
  let name = fileName;
  if (!name && typeof File === 'function' && src instanceof File)
    name = src.name;
  if (!name && typeof src === 'string' && !/^(data|blob):/i.test(src))
    name = src.split(/[?#]/)[0]!.split('/').pop() ?? '';
  name ||= 'document';
  return /\.pdf$/i.test(name) ? name : `${name}.pdf`;
}

/** The bytes to save: what was given, or what the engine downloaded. */
async function getFileBlob(host: PdfViewerBase): Promise<Blob | null> {
  const { src, handle } = host;
  const type = 'application/pdf';
  if (typeof Blob === 'function' && src instanceof Blob) return src;
  if (src instanceof ArrayBuffer || src instanceof Uint8Array)
    return new Blob([src as BlobPart], { type });
  const data = await handle?.getData?.();
  return data ? new Blob([data.slice()], { type }) : null;
}

/** Saves the file of the open document. */
export async function handleDownload(host: PdfViewerBase): Promise<void> {
  if (host.disableDownload || !host.handle) return;
  const name = getDownloadName(host);
  try {
    const blob = await getFileBlob(host);
    if (blob) return void downloadBlob(blob, name);
    const link = document.createElement('a');
    link.href = typeof host.src === 'string' ? host.src : '';
    link.download = name;
    link.rel = 'noopener';
    link.click();
  } catch {
    host.announceText('pdfViewerDownloadError');
  }
}
