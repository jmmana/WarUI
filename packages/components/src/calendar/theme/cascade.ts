/** Moves inline styles into a rule of `@layer war.structure` with no specificity, or drops them (unstyled). */
export type CascadeMode = 'layers' | 'unstyled' | 'bare';

const LAYOUT = /^(position|inset|top|left|right|bottom|width|height|(min-|max-)?(inline|block)-size|(min|max)-(width|height)|display|flex|grid|place|align|justify|order|overflow|z-index|box-sizing|pointer-events|visibility|transform|translate|table-layout|border-collapse|white-space|vertical-align)/;

export class CalendarCascade {
  private readonly original = new WeakMap<Element, Map<string, string>>();
  private readonly ids = new Map<string, number>();
  private readonly rules: string[] = [];

  constructor(private readonly scope: string, private readonly sheet: HTMLStyleElement) {}

  apply(root: HTMLElement, mode: CascadeMode): void {
    const before = this.rules.length;
    for (const el of [root, ...root.querySelectorAll<HTMLElement>('[style]')]) this.applyElement(root, el, mode);
    if (this.rules.length !== before) this.sync();
  }

  /** Puts every inline style back. */
  handleRestore(root: HTMLElement): void {
    for (const el of [root, ...root.querySelectorAll<HTMLElement>('*')]) {
      const saved = this.original.get(el);
      if (!saved) continue;
      for (const [name, value] of parseStyle(el.getAttribute('style'))) saved.set(name, value);
      el.setAttribute('style', formatStyle(saved));
      el.removeAttribute('data-war-style');
      this.original.delete(el);
    }
  }

  private applyElement(root: HTMLElement, el: HTMLElement, mode: CascadeMode): void {
    const inline = parseStyle(el.getAttribute('style'));
    const saved = this.original.get(el) ?? new Map<string, string>();
    const kept = new Map<string, string>();
    let isChanged = false;
    for (const [name, value] of inline) {
      const isKept = mode === 'bare' ? name === 'display' && value === 'none' : LAYOUT.test(name) || name.startsWith('--');
      if (isKept) kept.set(name, value);
      else isChanged = true;
      if (!isKept) saved.set(name, value);
    }
    if (!isChanged) return;
    this.original.set(el, saved);
    el.setAttribute('style', formatStyle(kept));
    if (mode !== 'layers') return;
    const text = formatStyle(saved);
    let id = this.ids.get(text);
    if (id === undefined) {
      id = this.rules.length;
      this.ids.set(text, id);
      const target = `[data-war-style="${id}"]`;
      this.rules.push(`:where(${this.scope}${target},${this.scope} ${target}){${text}}`);
    }
    el.setAttribute('data-war-style', String(id));
  }

  private sync(): void {
    this.sheet.textContent = `@layer war.structure{\n${this.rules.join('\n')}\n}`;
  }
}

/** Declarations of a `style` attribute, shorthands with `var()` included. */
export function parseStyle(text: string | null): Map<string, string> {
  const result = new Map<string, string>();
  for (const chunk of (text ?? '').split(/;(?![^(]*\))/)) {
    const colon = chunk.indexOf(':');
    if (colon > 0) result.set(chunk.slice(0, colon).trim(), chunk.slice(colon + 1).trim());
  }
  return result;
}

function formatStyle(declarations: ReadonlyMap<string, string>): string {
  return [...declarations].map(([name, value]) => `${name}:${value};`).join('');
}
