import { TreeExportError, type TreeExportOptions } from '../../tree-io.js';
import { buildJsonItems, nestJsonItems } from './export-json-items.js';
import { TreeExportText } from './export-render-text.js';
import type { ExportBuild, ExportRendered } from './export-types.js';

/** Export base: renders the JSON format, nested or flat. */
export class TreeExportJson extends TreeExportText {
  protected async renderJson(
    o: TreeExportOptions,
    b: ExportBuild,
    warnings: string[],
  ): Promise<ExportRendered> {
    const items = buildJsonItems(this.grid, o, b, warnings);
    const data: unknown =
      o.jsonShape === 'flat' ? items : nestJsonItems(o, b, items);
    let text: string;
    let worker = false;
    try {
      if (this.wantsWorker(o, b.rows.length)) {
        const r = await this.runInWorker(
          { kind: 'json', data, indent: o.jsonIndent ?? 2 },
          o,
          warnings,
        );
        text = (r.res as { text: string }).text;
        worker = r.worker;
      } else text = JSON.stringify(data, null, o.jsonIndent ?? 2);
    } catch (e) {
      if (e instanceof TreeExportError && e.code !== 'worker-error') throw e;
      throw new TreeExportError(
        'circular-reference',
        String((e as Error).message ?? e),
      );
    }
    return { data: text, text, worker };
  }
}
