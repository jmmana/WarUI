/**
 * Printing of war-tree-grid (A10): a print document is built from the data
 * (not from the virtualized DOM), so every row of the scope is present, and it
 * is printed from a hidden frame; the grid itself is never touched.
 */
import { PRINT_ALIASES, treeAliasPick } from './tree-aliases.js';
import type { PropertyDeclarations } from 'lit';
import type { WarTreeGrid } from './war-tree-grid.js';
import { treeRead } from './tree-model.js';
import { treeText } from './tree-io-core.js';
import type { TreeExportOptions, TreeExportScope, TreeIo } from './tree-io.js';

export interface TreePrintOptions {
  scope?: TreeExportScope;
  expandAll?: boolean;
  hideColumns?: readonly string[];
  className?: string;
  orientation?: 'portrait' | 'landscape';
  paperSize?: 'A3' | 'A4' | 'A5' | 'Letter' | 'Legal';
  fitToWidth?: boolean;
  title?: string;
  repeatTitle?: boolean;
  headerTemplate?: string;
  footerTemplate?: string;
  fontScale?: number;
  /** Returns the document without printing it. */
  preview?: boolean;
  /** Used instead of the hidden frame; receives the finished document. */
  printer?: (html: string) => void | Promise<void>;
  /** Asked before very large prints. */
  confirmLarge?: (rows: number) => boolean | Promise<boolean>;
}
export interface TreePrintResult {
  html: string;
  rowCount: number;
  printed: boolean;
  cancelled: boolean;
  fontPt: number;
  chunks: number;
}

const PAPER: Record<string, [number, number]> = {
  A3: [842, 1191],
  A4: [595, 842],
  A5: [420, 595],
  Letter: [612, 792],
  Legal: [612, 1008],
};
const MIN_FONT_PT = 8;
const BASE_FONT_PT = 10;
export const TREE_PRINT_LARGE = 10000;

const esc = (s: unknown): string =>
  treeText(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** A margin-box `content` value from a template with {page}, {pages}, {title}, {date}. */
export function treePrintContent(
  template: string,
  vars: { title: string; date: string },
): string {
  const parts: string[] = [];
  for (const piece of template.split(
    /(\{page\}|\{pages\}|\{title\}|\{date\})/,
  )) {
    if (!piece) continue;
    if (piece === '{page}') parts.push('counter(page)');
    else if (piece === '{pages}') parts.push('counter(pages)');
    else {
      const text =
        piece === '{title}'
          ? vars.title
          : piece === '{date}'
            ? vars.date
            : piece;
      parts.push(
        '"' +
          text.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, ' ') +
          '"',
      );
    }
  }
  return parts.join(' ') || '""';
}

export class TreePrint {
  static properties: PropertyDeclarations = {
    printOptions: { attribute: false },
  };
  printing = false;

  constructor(
    private readonly grid: WarTreeGrid,
    private readonly io: TreeIo,
  ) {}
  private fire(name: string, detail: unknown, cancelable = false): boolean {
    return (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit(name, detail, { cancelable });
  }
  private opts(o?: TreePrintOptions): TreePrintOptions {
    return {
      ...(this.grid as unknown as { printOptions?: TreePrintOptions })
        .printOptions,
      ...(treeAliasPick(this.grid, PRINT_ALIASES) as TreePrintOptions),
      ...o,
    };
  }

  buildHtml(options?: TreePrintOptions): {
    html: string;
    rowCount: number;
    fontPt: number;
    chunks: number;
  } {
    const o = this.opts(options);
    const exp: TreeExportOptions = {
      scope: o.scope ?? (o.expandAll === false ? 'visible' : 'all'),
    };
    const rows = this.io.getExportRows(exp.scope, exp);
    const hide = new Set(o.hideColumns ?? []);
    const cols = this.grid.colsUi.cols
      .leaves()
      .filter(
        (l) =>
          !hide.has(l.id) && !hide.has(l.field) && l.def.exportable !== false,
      );
    const widths = this.grid.getColumnLayout().widths;
    const widthPt = (id: string) => (widths[id] ?? 120) * 0.75;
    const [pw, ph] = PAPER[o.paperSize ?? 'A4'] ?? PAPER['A4']!;
    const landscape = o.orientation === 'landscape';
    const usable = (landscape ? ph : pw) - 72;
    const total = cols.reduce((n, c) => n + widthPt(c.id), 0) || 1;
    let font = BASE_FONT_PT * (o.fontScale ?? 1);
    let groups = [cols];
    if (o.fitToWidth && total > usable) {
      const scale = usable / total;
      font = Math.max(MIN_FONT_PT, font * scale);
      if (BASE_FONT_PT * (o.fontScale ?? 1) * scale < MIN_FONT_PT) {
        const limit =
          usable / (MIN_FONT_PT / (BASE_FONT_PT * (o.fontScale ?? 1)));
        const head = cols[0]!;
        groups = [];
        let cur = [head];
        let w = widthPt(head.id);
        for (const c of cols.slice(1)) {
          if (cur.length > 1 && w + widthPt(c.id) > limit) {
            groups.push(cur);
            cur = [head];
            w = widthPt(head.id);
          }
          cur.push(c);
          w += widthPt(c.id);
        }
        groups.push(cur);
      }
    }
    const treeId = this.grid.treeField;
    const levels = new Set<number>();
    const title = o.title ?? '';
    const date = new Date(this.grid.platform.currentTime)
      .toISOString()
      .slice(0, 10);
    const tables = groups.map((g, gi) => {
      const head = g
        .map(
          (c) =>
            `<th scope="col">${esc(c.def.exportHeader ?? c.def.header ?? c.field)}</th>`,
        )
        .join('');
      const titleRow =
        title && (gi === 0 || o.repeatTitle)
          ? `<tr class="print-title"><th colspan="${g.length}">${esc(title)}</th></tr>`
          : '';
      const body = rows
        .map((r) => {
          levels.add(r.level);
          const cells = g
            .map((c) => {
              const v = c.def.valueGetter
                ? c.def.valueGetter(r.node.row)
                : treeRead(r.node.row, c.field);
              const text = c.def.format
                ? c.def.format(v, r.node.row)
                : (v ?? '');
              const cls = c.id === treeId ? ` class="tree lv${r.level}"` : '';
              return `<td${cls}>${esc(text instanceof Date ? text.toISOString() : text)}</td>`;
            })
            .join('');
          return `<tr data-id="${esc(r.id)}">${cells}</tr>`;
        })
        .join('');
      return `<table${gi ? ' class="continuation"' : ''}><thead>${titleRow}<tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
    });
    const indents = [...levels]
      .map(
        (l) => `td.tree.lv${l}{padding-inline-start:${(l * 1.2).toFixed(1)}em}`,
      )
      .join('');
    const content = (t: string | undefined) =>
      t ? treePrintContent(t, { title, date }) : undefined;
    const margin = [
      content(o.headerTemplate)
        ? `@top-center{content:${content(o.headerTemplate)}}`
        : '',
      content(o.footerTemplate)
        ? `@bottom-center{content:${content(o.footerTemplate)}}`
        : '',
    ].join('');
    const dir = (this.grid as unknown as { layoutDirection?: string })
      .layoutDirection;
    const html = `<!DOCTYPE html><html${dir ? ` dir="${esc(dir)}"` : ''}><head><meta charset="utf-8"><title>${esc(title || 'Tree grid')}</title><style>
:root{color-scheme:light}
@page{size:${esc(o.paperSize ?? 'A4')} ${landscape ? 'landscape' : 'portrait'};margin:0.5in;${margin}}
body{margin:0;font:${font}pt system-ui,sans-serif;color:CanvasText;background:Canvas}
table{width:100%;border-collapse:collapse;margin-block-end:1em}
thead{display:table-header-group}
tr{break-inside:avoid;page-break-inside:avoid}
th,td{border:1px solid CanvasText;padding:2pt 4pt;text-align:start;vertical-align:top;overflow-wrap:anywhere}
th{font-weight:700}
.print-title th{border:0;text-align:start;font-size:1.3em}
table.continuation{break-before:page}
${indents}
</style></head><body class="${esc(['war-tree-grid-print', o.className ?? ''].join(' ').trim())}">${tables.join('')}</body></html>`;
    return { html, rowCount: rows.length, fontPt: font, chunks: groups.length };
  }

  async print(options?: TreePrintOptions): Promise<TreePrintResult> {
    const o = this.opts(options);
    const built = this.buildHtml(o);
    const base = { ...built, printed: false, cancelled: false };
    if (
      !this.fire('before-print', { rowCount: built.rowCount, options: o }, true)
    )
      return { ...base, cancelled: true };
    if (built.rowCount >= TREE_PRINT_LARGE) {
      this.fire('print-warning', { rowCount: built.rowCount });
      const ask =
        o.confirmLarge ??
        ((n: number) =>
          typeof window.confirm === 'function'
            ? window.confirm(`Printing ${n} rows can be slow. Continue?`)
            : true);
      if (!(await ask(built.rowCount))) return { ...base, cancelled: true };
    }
    if (o.preview) return base;
    this.printing = true;
    try {
      if (o.printer) await o.printer(built.html);
      else await this.frame(built.html);
    } finally {
      this.printing = false;
      this.fire('after-print', { rowCount: built.rowCount });
    }
    return { ...base, printed: true };
  }

  private frame(html: string): Promise<void> {
    return new Promise((resolve) => {
      const f = document.createElement('iframe');
      f.setAttribute('aria-hidden', 'true');
      f.title = 'print';
      Object.assign(f.style, {
        position: 'fixed',
        insetInlineEnd: '0',
        insetBlockEnd: '0',
        inlineSize: '0',
        blockSize: '0',
        border: '0',
      });
      const done = () => {
        f.remove();
        resolve();
      };
      f.onload = () => {
        try {
          f.contentWindow?.focus();
          f.contentWindow?.addEventListener('afterprint', done, { once: true });
          f.contentWindow?.print();
        } finally {
          setTimeout(done, 1000);
        }
      };
      f.srcdoc = html;
      document.body.append(f);
    });
  }
}
