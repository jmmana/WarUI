/**
 * PNG rasterization and the toolbar download and import actions. Loaded by
 * `exportPng()`, by using the toolbar export menu or file picker, by setting
 * `exportNode` or by a connector that blends two colours.
 */
import { DiagramExportError,resolveDiagramRasterSize,setDiagramPngDpi } from '@warlockcode/warui-core/diagram/export';
import type { DiagramHost } from '../diagram-host.js';
import type { DiagramPngOptions } from '../diagram-types.js';

export { applyExportContent,render } from '../svg-paint.js';

/** Draws SVG markup on a canvas and resolves it as a PNG with its DPI set. */
export async function createPngFromSvg(host: DiagramHost, svgText: string, width: number, height: number, options: DiagramPngOptions): Promise<Blob> {
  const size = resolveDiagramRasterSize(width, height, options);
  const image = new Image();
  const url = URL.createObjectURL(
    new Blob([svgText], { type: 'image/svg+xml' }),
  );
  try {
    await loadImage(image, url);
    const canvas = host.ownerDocument.createElement('canvas');
    canvas.width = size.width;
    canvas.height = size.height;
    const context = canvas.getContext('2d');
    if (!context)
      throw new DiagramExportError('The browser cannot create a canvas host large. Use a lower scale.');
    context.drawImage(image, 0, 0, size.width, size.height);
    const blob = await getCanvasPng(canvas);
    const bytes = setDiagramPngDpi(new Uint8Array(await blob.arrayBuffer()), size.dpi);
    return new Blob([bytes as BlobPart], { type: 'image/png' });
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Loads a URL into an image, rejecting when it cannot be rendered. */
function loadImage(image: HTMLImageElement, url: string): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () =>
      reject(new DiagramExportError('Could not render the diagram.'));
    image.src = url;
  });
}

/** Encodes a canvas as a PNG blob, explaining why it cannot. */
function getCanvasPng(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise<Blob>((resolve, reject) => {
    try {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new DiagramExportError('PNG failed. The canvas may be too large; use a lower scale.'))),
        'image/png',
      );
    } catch {
      reject(new DiagramExportError('The canvas is tainted by a cross-origin image and cannot be exported.'));
    }
  });
}

/** Downloads a blob under a file name and emits `war-export`. */
export function createDownload(host: DiagramHost, name: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = host.ownerDocument.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  host.emit('export', { name, size: blob.size });
}

/** Builds the file of a toolbar export choice and downloads it. */
export function handleExport(host: DiagramHost, kind: 'json' | 'svg' | 'png' | 'sql'): void {
  if (kind === 'png') {
    host.exportPng().then(
      (b) => createDownload(host, 'diagram.png', b),
      () => undefined,
    );
    return;
  }
  const text =
    kind === 'json'
      ? host.exportJson()
      : kind === 'svg'
        ? host.exportSvg()
        : host.exportSql();
  const type =
    kind === 'json'
      ? 'application/json'
      : kind === 'svg'
        ? 'image/svg+xml'
        : 'text/plain';
  createDownload(host, `diagram.${kind}`, new Blob([text], { type }));
}

/** Reads a picked file into the diagram, reporting `war-import-error` when it is invalid. */
export function loadImportFile(host: DiagramHost, input: HTMLInputElement, file: File): void {
  file.text().then(
    (text) => {
      try {
        host.importJson(text);
      } catch (error) {
        host.emit('import-error', {
          message: error instanceof Error ? error.message : 'Invalid file.',
        });
      }
      input.value = '';
    },
    () => undefined,
  );
}
