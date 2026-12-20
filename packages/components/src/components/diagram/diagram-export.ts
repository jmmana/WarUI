import { DiagramExportError,escapeDiagramXml,namespaceDiagramSvgIds,resolveDiagramRasterSize,setDiagramPngDpi } from '@warlockcode/warui-core/diagram/export';
import { sanitizeDiagramPaint } from '@warlockcode/warui-core/diagram/style';
import type { DiagramHost } from './diagram-host.js';
import type { DiagramPngOptions,DiagramSvgOptions } from './diagram-types.js';

let exportCounter = 0;

/** Clones the viewport group without adornments and serializes it. */
function serializeViewportClone(host: DiagramHost, group: Element, inlineStyles: boolean): string {
  const view = host.ownerDocument.defaultView;
      // Adornments that must not leave the app: the live elements lose their
      // state classes while the styles are read, and come back afterwards.
      const state = [...group.querySelectorAll('.selected')];
      state.forEach((el) => el.classList.remove('selected'));
      const clone = group.cloneNode(true) as SVGGElement;
      clone.removeAttribute('style');
      if (inlineStyles) {
        const props = [
          'fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'opacity',
          'fill-opacity', 'font-family', 'font-size', 'font-weight',
          'text-anchor', 'dominant-baseline', 'paint-order',
        ];
        const live = [...group.querySelectorAll('*')];
        const copies = [...clone.querySelectorAll('*')];
        live.forEach((el, i) => {
          const target = copies[i];
          if (!target || !view) return;
          const cs = view.getComputedStyle(el);
          target.setAttribute(
            'style',
            props.map((prop) => `${prop}:${cs.getPropertyValue(prop)}`).join(';'),
          );
        });
      }
      state.forEach((el) => el.classList.add('selected'));
      const helpers =
        '.er-port, .er-handle, .er-resize, .er-effect, .er-preview, .connector-hit, .er-row-hit, .er-title-hit, .page, .find-ring, .anchor, .group-toggle, .tooltip';
      clone.querySelectorAll(helpers).forEach((e) => e.remove());
      clone
        .querySelectorAll('[tabindex], [role], [aria-selected], [aria-label], [aria-description]')
        .forEach((e) => {
          for (const name of ['tabindex', 'aria-selected', 'aria-description'])
            e.removeAttribute(name);
        });
  return new XMLSerializer().serializeToString(clone);
}

/** Builds the background rect of an exported SVG, or an empty string. */
function backgroundRect(
  host: DiagramHost,
  surface: Element | null | undefined,
  background: DiagramSvgOptions['background'],
  box: { x: number; y: number; w: number; h: number },
): string {
  const { x, y, w, h } = box;
  const view = host.ownerDocument.defaultView;
    const choice = background ?? 'surface';
    const bg =
      choice === 'transparent'
        ? ''
        : choice === 'surface'
          ? view?.getComputedStyle(surface ?? host).getPropertyValue('background-color') || ''
          : (sanitizeDiagramPaint(choice) ?? '');
    const fill = bg && bg !== 'transparent' && !/[,/]\s*0\s*\)$/.test(bg)
      ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${escapeDiagramXml(bg)}"/>`
      : '';
  return fill;
}

/**
   * Standalone SVG of the content, with theme colours resolved so it renders
   * anywhere. Selection, find and group-toggle adornments are left out, ids
   * are unique per export, and the document carries `title` and `desc`.
   * A number is taken as the padding.
   */
export function exportSvg(host: DiagramHost, options: number | DiagramSvgOptions = {}): string {
    const opts = typeof options === 'number' ? { padding: options } : options;
    const padding = Number.isFinite(opts.padding) ? Math.max(0, opts.padding!) : 24;
    const surface = host.shadowRoot?.querySelector('svg');
    const group = surface?.querySelector('.viewport-group');
    const bounds = host.getContentBounds();
    const x = (bounds?.x ?? 0) - padding;
    const y = (bounds?.y ?? 0) - padding;
    const w = (bounds?.width ?? 0) + padding * 2;
    const h = (bounds?.height ?? 0) + padding * 2;
    const title = escapeDiagramXml(opts.title ?? host.label ?? 'Diagram');
    const desc = escapeDiagramXml(
      opts.description ??
        `${host.model.nodes.length} nodes and ${host.model.connectors.length} connectors.`,
    );
    let body = '';
    if (surface && group && bounds) {
      body = serializeViewportClone(host, group, opts.inlineStyles !== false);
    }
    const fill = backgroundRect(host, surface, opts.background, { x, y, w, h });
    exportCounter += 1;
    return namespaceDiagramSvgIds(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}" role="img"><title>${title}</title><desc>${desc}</desc>${fill}${body}</svg>`,
      `war-export-${exportCounter}-`,
    );
  }

/** Executes exportPng for WarDiagram. */
export async function exportPng(host: DiagramHost, options: number | DiagramPngOptions = {}): Promise<Blob> {
  const opts = typeof options === 'number' ? { scale: options } : options;
  const bounds = host.getContentBounds();
  if (!bounds) throw new DiagramExportError('Nothing to export.');
  const padding = Number.isFinite(opts.padding) ? Math.max(0, opts.padding!) : 24;
  const size = resolveDiagramRasterSize(
    bounds.width + padding * 2,
    bounds.height + padding * 2,
    opts,
  );
  const svgText = host.exportSvg({
    padding,
    background: opts.background ?? 'surface',
  });
  const image = new Image();
  const url = URL.createObjectURL(
    new Blob([svgText], { type: 'image/svg+xml' }),
  );
  try {
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () =>
        reject(new DiagramExportError('Could not render the diagram.'));
      image.src = url;
    });
    const canvas = host.ownerDocument.createElement('canvas');
    canvas.width = size.width;
    canvas.height = size.height;
    const context = canvas.getContext('2d');
    if (!context)
      throw new DiagramExportError('The browser cannot create a canvas host large. Use a lower scale.');
    context.drawImage(image, 0, 0, size.width, size.height);
    const blob = await new Promise<Blob>((resolve, reject) => {
      try {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new DiagramExportError('PNG failed. The canvas may be too large; use a lower scale.'))),
          'image/png',
        );
      } catch {
        reject(new DiagramExportError('The canvas is tainted by a cross-origin image and cannot be exported.'));
      }
    });
    const bytes = setDiagramPngDpi(new Uint8Array(await blob.arrayBuffer()), size.dpi);
    return new Blob([bytes as BlobPart], { type: 'image/png' });
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Executes download for WarDiagram. */
export function download(host: DiagramHost, name: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = host.ownerDocument.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  host.emit('export', { name, size: blob.size });
}

/** Executes onExport for WarDiagram. */
export function handleExport(host: DiagramHost, kind: 'json' | 'svg' | 'png' | 'sql'): void {
  if (kind === 'png') {
    host.exportPng().then(
      (b) => download(host, 'diagram.png', b),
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
  download(host, `diagram.${kind}`, new Blob([text], { type }));
}

/** Executes onImportFile for WarDiagram. */
export function onImportFile(host: DiagramHost, event: Event): void {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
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
