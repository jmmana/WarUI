import { DiagramBaseDiagnostics } from './diagram-base-diagnostics.js';
import { download,exportPng,exportSvg,onExport,onImportFile } from './diagram-export.js';
import { getDiagramHost } from './diagram-host.js';
import type { DiagramPngOptions,DiagramSvgOptions } from './diagram-types.js';

export class DiagramBaseExport extends DiagramBaseDiagnostics {
  /**
   * Standalone SVG of the content, with theme colours resolved so it renders
   * anywhere. Selection, find and group-toggle adornments are left out, ids
   * are unique per export, and the document carries `title` and `desc`.
   * A number is taken as the padding.
   */
  exportSvg(options: number | DiagramSvgOptions = {}): string { return exportSvg(getDiagramHost(this), options); }

  /**
   * PNG of the content. `scale` is pixels per model unit, `dpi` sets the
   * resolution recorded in the file (and the scale when none is given).
   * Throws a DiagramExportError when the output would exceed `maxPixels`
   * or when the browser refuses to read the canvas. A number is the scale.
   */
  exportPng(options: number | DiagramPngOptions = {}): Promise<Blob> { return exportPng(getDiagramHost(this), options); }

  private download(name: string, blob: Blob): void { download(getDiagramHost(this), name, blob); }

  private onExport(kind: 'json' | 'svg' | 'png' | 'sql'): void { onExport(getDiagramHost(this), kind); }

  private onImportFile(event: Event): void { onImportFile(getDiagramHost(this), event); }
}
