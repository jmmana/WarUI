import type { DiagramExampleElement } from './diagram-example.js';

/** The animation, localisation and direction services the examples drive. */
export interface DiagramLabElement extends DiagramExampleElement {
  animation: Record<string, unknown>;
  locale: string;
  messages: Record<string, string>;
  fallbackLocales: string[];
  showMessageKeys: boolean;
  textDirection: 'auto' | 'ltr' | 'rtl';
  extras: {
    setAnimationEnabled(enabled: boolean): void;
    isAnimationEnabled(): boolean;
    getResolvedAnimation(category?: string): { enabled: boolean; duration: number; easing: string };
    animate(
      key: string,
      from: Record<string, number>,
      to: Record<string, number>,
      onFrame: (values: Record<string, number>, progress: number) => void,
      category?: string,
    ): Promise<{ outcome: string; values: Record<string, number> }>;
    animateNodes(targets: Map<string, { x: number; y: number }>): Promise<unknown>;
    animateViewport(target: { x: number; y: number; zoom: number }): Promise<{ outcome: string }>;
    reportFrame(ms: number): boolean;
    setTokens(tokens: Record<string, string>): string[];
    getOverriddenTokens(): string[];
    animator: { running: number; setDegraded(on: boolean): void };
    t(key: string, params?: Record<string, string | number>): string;
    getDirection(): 'ltr' | 'rtl';
  };
  getToken(name: string): string;
  select(ids: readonly string[]): void;
  getConnectorRoute?(id: string): { points?: { x: number; y: number }[] } | undefined;
}

export const lab = (element: HTMLElement): DiagramLabElement => element as DiagramLabElement;

/** A small flowchart of `n` nodes in a grid, used by the motion and locale demos. */
export function flowData(n: number) {
  const nodes = Array.from({ length: n }, (_, i) => ({
    id: `n${i}`,
    text: `Step ${i + 1}`,
    x: 40 + (i % 4) * 170,
    y: 40 + Math.floor(i / 4) * 110,
    width: 130,
    height: 56,
  }));
  const edges = nodes.slice(1).map((node, i) => ({ from: `n${i}`, to: node.id }));
  return { nodes, edges };
}

export function loadFlow(element: HTMLElement, n: number): void {
  const { nodes, edges } = flowData(n);
  lab(element).setData(nodes, edges);
}

export function addButton(target: HTMLElement, label: string, onClick: () => void): HTMLButtonElement {
  const b = target.ownerDocument.createElement('button');
  b.type = 'button';
  b.textContent = label;
  b.addEventListener('click', onClick);
  target.append(b);
  return b;
}

/** A polite live region that the demos write their measured results into. */
export function addReadout(target: HTMLElement, className = 'readout'): HTMLOutputElement {
  target.querySelector(`output.${className}`)?.remove();
  const out = target.ownerDocument.createElement('output');
  out.className = className;
  out.setAttribute('aria-live', 'polite');
  target.append(out);
  return out;
}

/** Renders rows as a captioned table with column headers. */
export function addTable(target: HTMLElement, caption: string, head: string[], rows: string[][]): HTMLTableElement {
  const doc = target.ownerDocument;
  const table = doc.createElement('table');
  const cap = doc.createElement('caption');
  cap.textContent = caption;
  const thead = doc.createElement('thead');
  const hr = doc.createElement('tr');
  for (const h of head) {
    const th = doc.createElement('th');
    th.scope = 'col';
    th.textContent = h;
    hr.append(th);
  }
  thead.append(hr);
  const tbody = doc.createElement('tbody');
  for (const r of rows) {
    const tr = doc.createElement('tr');
    for (const c of r) {
      const td = doc.createElement('td');
      td.textContent = c;
      tr.append(td);
    }
    tbody.append(tr);
  }
  table.append(cap, thead, tbody);
  target.append(table);
  return table;
}

export const selectOptions = (values: string[]) => values.map((v) => ({ value: v, label: v }));
