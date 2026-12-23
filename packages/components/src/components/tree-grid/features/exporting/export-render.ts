import type { TreeExportOptions } from '../../tree-io.js';
import { TreeExportXlsx } from './export-render-xlsx.js';
import type { ExportBuild, ExportRendered } from './export-types.js';

/** Export base: picks the renderer of the requested format. */
export class TreeExportRender extends TreeExportXlsx {
  protected async render(
    format: string,
    o: TreeExportOptions,
    b: ExportBuild,
    warnings: string[],
  ): Promise<ExportRendered> {
    if (format === 'csv' || format === 'txt')
      return this.renderDelimited(format, o, b, warnings);
    if (format === 'json') return this.renderJson(o, b, warnings);
    if (format === 'xlsx') return this.renderXlsx(o, b, warnings);
    return this.renderAdapter(format, o, b);
  }
}
