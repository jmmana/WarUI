import { DiagramExportError } from './export-error.js';

export { DiagramExportError };
export {
  DIAGRAM_MAX_EXPORT_PIXELS,
  readDiagramPngDpi,
  resolveDiagramRasterSize,
  setDiagramPngDpi,
  type DiagramRasterOptions,
  type DiagramRasterSize,
} from './export-png.js';

export function escapeDiagramXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Prefixes every id of an SVG document and the references to it, so that two
 * exports embedded in one page cannot collide.
 */
export function namespaceDiagramSvgIds(svg: string, prefix: string): string {
  const ids = new Set<string>();
  for (const m of svg.matchAll(/\sid="([^"]*)"/g)) ids.add(m[1]!);
  if (!ids.size) return svg;
  return svg
    .replace(/(\sid=")([^"]*)"/g, (_m, a: string, id: string) => `${a}${prefix}${id}"`)
    .replace(/url\((&quot;|["']|)#([^)"'&]+)\1\)/g, (m, quote: string, id: string) =>
      ids.has(id) ? `url(${quote}#${prefix}${id}${quote})` : m,
    )
    .replace(/((?:xlink:)?href=")#([^"]+)"/g, (m, a: string, id: string) =>
      ids.has(id) ? `${a}#${prefix}${id}"` : m,
    );
}
