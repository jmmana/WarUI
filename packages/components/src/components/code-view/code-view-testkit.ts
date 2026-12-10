import type { WarCodeView } from './war-code-view.js';

type Props = Partial<Record<keyof WarCodeView | string, unknown>>;

const mounted = new Set<WarCodeView>();

/** Test helpers for hosts and for this package (CODEV-A26-F01): mount, read what is drawn, stream, clean up. */
export const warCodeViewTestKit = {
  /** Creates a viewer with the given properties, appends it and waits for the first render. */
  async mount(
    props: Props = {},
    parent: ParentNode = document.body,
  ): Promise<WarCodeView> {
    await import('./war-code-view.js');
    const el = document.createElement('war-code-view') as WarCodeView;
    Object.assign(el, props);
    parent.append(el);
    mounted.add(el);
    await el.updateComplete;
    return el;
  },

  /** The characters of every line, joined with line breaks. */
  textOf(el: WarCodeView): string {
    return [...el.shadowRoot!.querySelectorAll('.line .text')]
      .filter((n) => !n.classList.contains('empty-side'))
      .map((n) =>
        (n.textContent ?? '').replace(/^(?:Added|Removed) line: /, ''),
      )
      .join('\n');
  },

  /** Rendered lines as 1-based number and text. */
  linesOf(el: WarCodeView): { line: number; text: string }[] {
    return [...el.shadowRoot!.querySelectorAll<HTMLElement>('.line')].map(
      (n) => ({
        line: Number(n.dataset['line']),
        text: n.querySelector('.text')?.textContent ?? '',
      }),
    );
  },

  /** Drawn token spans as text and category, in document order. */
  tokensOf(el: WarCodeView): { text: string; category: string }[] {
    return [
      ...el.shadowRoot!.querySelectorAll<HTMLElement>('[class^="t-"]'),
    ].map((n) => ({
      text: n.textContent ?? '',
      category: [...n.classList].find((c) => c.startsWith('t-'))!.slice(2),
    }));
  },

  /** Merged diagnostics as line, column, severity and message. */
  diagnosticsOf(
    el: WarCodeView,
  ): { line: number; column: number; severity: string; message: string }[] {
    return el.allDiagnostics.map(({ line, column, severity, message }) => ({
      line,
      column,
      severity,
      message,
    }));
  },

  /** Waits for rendering and for the debounced validation. */
  async settle(el: WarCodeView, ms = 200): Promise<void> {
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, ms));
    await el.updateComplete;
  },

  /** Feeds chunks as a scripted stream and ends it. */
  async stream(
    el: WarCodeView,
    chunks: readonly string[],
    options: { delay?: number; status?: 'complete' | 'error' | 'aborted' } = {},
  ): Promise<void> {
    for (const c of chunks) {
      el.append(c);
      if (options.delay) await new Promise((r) => setTimeout(r, options.delay));
    }
    el.endStream({ status: options.status ?? 'complete' });
    await el.updateComplete;
  },

  /** Removes every viewer mounted with this kit. */
  cleanup(): void {
    for (const el of mounted) el.remove();
    mounted.clear();
  },
};
