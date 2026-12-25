import { DiagramExportError,escapeDiagramXml,namespaceDiagramSvgIds } from '@warlockcode/warui-core/diagram/export';
import { sanitizeDiagramPaint } from '@warlockcode/warui-core/diagram/style';
import { loadFeature } from '../../base/features.js';
import type { DiagramHost } from './diagram-host.js';
import type { DiagramPngOptions,DiagramSvgOptions } from './diagram-types.js';

let exportCounter = 0;

/** Takes out whatever would make the exported file load something: only `#` and `data:image` stay. */
function applyOfflineRules(clone: Element): void {
  clone.querySelectorAll('style, foreignObject').forEach((e) => e.remove());
  for (const el of [...clone.querySelectorAll('*')])
    for (const { name, value } of [...el.attributes]) {
      const link = name === 'href' || name.endsWith(':href') || name === 'src';
      if (link && !/^\s*(#|data:image\/)/i.test(value)) el.remove();
      else if (/url\(\s*(?!["']?\s*(#|data:image\/))/i.test(value)) el.removeAttribute(name);
    }
}

/** Clones the viewport group without adornments and serializes it. */
function formatViewportClone(host: DiagramHost, group: Element, inlineStyles: boolean): string {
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
          // A stop has one thing to keep: its colour.
          const names = el.localName === 'stop' ? ['stop-color'] : props;
          target.setAttribute(
            'style',
            names.map((prop) => `${prop}:${cs.getPropertyValue(prop)}`).join(';'),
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
  host.feature<typeof import('./features/export-content.js')>('exportContent')?.applyExportContent(host, clone);
  applyOfflineRules(clone);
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

/** The default description of an exported drawing. */
function getExportDescription(host: DiagramHost): string {
  const nodes = host.model.nodes.length;
  const connectors = host.model.connectors.length;
  const english = `${nodes} ${nodes === 1 ? 'node' : 'nodes'} and ${connectors} ${connectors === 1 ? 'connector' : 'connectors'}.`;
  return host.extras.getText('export.description', english, { nodes, connectors });
}

/**
   * Standalone SVG of the content, with theme colours resolved so it renders
   * anywhere. Selection, find and group-toggle adornments are left out, ids
   * are unique per export, and the document carries `title` and `desc`.
   * A number is taken as the padding.
   */
export function getExportSvg(host: DiagramHost, options: number | DiagramSvgOptions = {}): string {
    const opts = typeof options === 'number' ? { padding: options } : options;
    const padding = Number.isFinite(opts.padding) ? Math.max(0, opts.padding!) : 24;
    const surface = host.shadowRoot?.querySelector('svg');
    const group = surface?.querySelector('.viewport-group');
    const bounds = host.getContentBounds();
    const x = (bounds?.x ?? 0) - padding;
    const y = (bounds?.y ?? 0) - padding;
    const w = (bounds?.width ?? 0) + padding * 2;
    const h = (bounds?.height ?? 0) + padding * 2;
    const title = escapeDiagramXml(opts.title ?? host.extras.getLabel() ?? 'Diagram');
    const desc = escapeDiagramXml(
      opts.description ?? getExportDescription(host),
    );
    let body = '';
    if (surface && group && bounds) {
      body = formatViewportClone(host, group, opts.inlineStyles !== false);
    }
    const fill = backgroundRect(host, surface, opts.background, { x, y, w, h });
    exportCounter += 1;
    return namespaceDiagramSvgIds(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}" role="img"><title>${title}</title><desc>${desc}</desc>${fill}${body}</svg>`,
      `war-export-${exportCounter}-`,
    );
  }

export { getExportSvg as exportSvg };

/** The on-demand module that rasterizes PNGs and runs the toolbar file actions. */
type ExportFiles = typeof import('./features/export-files.js');

/** Creates the PNG of the diagram: the SVG is taken now, the raster code loads on demand. */
export async function createPngExport(host: DiagramHost, options: number | DiagramPngOptions = {}): Promise<Blob> {
  const opts = typeof options === 'number' ? { scale: options } : options;
  const bounds = host.getContentBounds();
  if (!bounds) throw new DiagramExportError('Nothing to export.');
  const padding = Number.isFinite(opts.padding) ? Math.max(0, opts.padding!) : 24;
  if (host.exportNode) await loadFeature(host, 'exportContent');
  const svgText = host.exportSvg({
    padding,
    background: opts.background ?? 'surface',
  });
  const feature = await loadFeature<ExportFiles>(host, 'exportFiles');
  if (!feature) throw new DiagramExportError('Could not load the export code.');
  return feature.createPngFromSvg(host, svgText, bounds.width + padding * 2, bounds.height + padding * 2, opts);
}

/** Tells the user, and the app through `war-import-error`, that a toolbar file action could not load. */
function handleLoadFailure(host: DiagramHost, key: 'export.loadFailed' | 'import.loadFailed'): void {
  const message = host.extras.t(key);
  host.announce(message);
  host.requestUpdate();
  host.emit('import-error', { message });
}

/** Downloads the diagram in the format picked in the toolbar, loading the code on demand. */
export function handleToolbarExport(host: DiagramHost, kind: 'json' | 'svg' | 'png' | 'sql'): void {
  void loadFeature<ExportFiles>(host, 'exportFiles').then((feature) => {
    if (feature) return feature.handleExport(host, kind);
    handleLoadFailure(host, 'export.loadFailed');
  });
}

/** Imports the file picked in the toolbar; reports `war-import-error` when the code cannot load. */
export function handleToolbarImport(host: DiagramHost, event: Event): void {
  // Read now: after the load the event no longer names the input.
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  void loadFeature<ExportFiles>(host, 'exportFiles').then((feature) => {
    if (feature) return feature.loadImportFile(host, input, file);
    input.value = '';
    handleLoadFailure(host, 'import.loadFailed');
  });
}
