/** TREE-A10-F13, TREE-A10-F14: print and preview lifecycle. */
import { TREE_PRINT_LARGE, type TreePrint, type TreePrintOptions, type TreePrintResult } from '../tree-print.js';

export async function print(printer: TreePrint, options?: TreePrintOptions): Promise<TreePrintResult> {
    const o = printer.opts(options);
    const built = printer.buildHtml(o);
    const base = { ...built, printed: false, cancelled: false };
    if (
      !printer.fire('before-print', { rowCount: built.rowCount, options: o }, true)
    )
      return { ...base, cancelled: true };
    if (built.rowCount >= TREE_PRINT_LARGE) {
      printer.fire('print-warning', { rowCount: built.rowCount });
      const ask =
        o.confirmLarge ??
        ((n: number) =>
          typeof window.confirm === 'function'
            ? window.confirm(`Printing ${n} rows can be slow. Continue?`)
            : true);
      if (!(await ask(built.rowCount))) return { ...base, cancelled: true };
    }
    if (o.preview) return base;
    printer.printing = true;
    try {
      if (o.printer) await o.printer(built.html);
      else await frame(built.html);
    } finally {
      printer.printing = false;
      printer.fire('after-print', { rowCount: built.rowCount });
    }
    return { ...base, printed: true };
  }

function frame(html: string): Promise<void> {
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
