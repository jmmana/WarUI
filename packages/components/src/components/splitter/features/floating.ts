import { html, type TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { WarSplitter } from '../war-splitter.js';

interface Internals {
  floats: Map<number, { x: number; y: number; at: number }>;
  items: { element?: Element | null; data: { title?: string; text?: string } }[];
  paneName(key: number): string;
  moveFloat(key: number, x: number, y: number): void;
  isolate(text: string): unknown;
  text(key: string, values?: Record<string, unknown>): string;
}

function renderFloat(host: WarSplitter, self: Internals, key: number): TemplateResult {
  const pane = self.floats.get(key)!;
  const name = self.paneName(key);
  const item = self.items[key]!;
  const move = (event: PointerEvent) => {
    const head = event.currentTarget as HTMLElement;
    const startX = event.clientX - pane.x;
    const startY = event.clientY - pane.y;
    head.setPointerCapture?.(event.pointerId);
    const over = (next: PointerEvent) =>
      self.moveFloat(key, next.clientX - startX, next.clientY - startY);
    const end = () => {
      head.removeEventListener('pointermove', over);
      head.removeEventListener('pointerup', end);
    };
    head.addEventListener('pointermove', over);
    head.addEventListener('pointerup', end);
  };
  return html`<div
    class="float"
    part="float"
    role="dialog"
    aria-label=${name}
    data-key=${key}
    style=${styleMap({ insetInlineStart: `${pane.x}px`, top: `${pane.y}px` })}
    @keydown=${(event: KeyboardEvent) => {
      const by = event.shiftKey ? 40 : 10;
      const keys: Record<string, [number, number]> = {
        ArrowLeft: [-by, 0],
        ArrowRight: [by, 0],
        ArrowUp: [0, -by],
        ArrowDown: [0, by],
      };
      if (event.target === event.currentTarget && keys[event.key]) {
        event.preventDefault();
        self.moveFloat(
          key,
          pane.x + keys[event.key]![0],
          pane.y + keys[event.key]![1],
        );
      } else if (event.key === 'Escape') unfloat(host, key);
    }}
    tabindex="0"
  >
    <div class="head" part="header" @pointerdown=${move}>
      <strong>${self.isolate(item.data.title ?? name)}</strong>
      <button
        type="button"
        aria-label=${self.text('splitterDockBack', { name })}
        @click=${() => unfloat(host, key)}
      >
        ⇲
      </button>
    </div>
    <div class="body" part="body">
      ${
        item.element
          ? html`<slot name="pane-${key}"></slot>`
          : self.isolate(item.data.text ?? '')
      }
    </div>
  </div>`;
}

/** Floating windows of detached panes. */
export function render(host: WarSplitter, keys: number[]): TemplateResult[] {
  const self = host as unknown as Internals;
  return keys.map((key) => renderFloat(host, self, key));
}

interface Self {
  order: number[];
  closed: Set<number>;
  floats: Map<number, { x: number; y: number; at: number }>;
  items: unknown[];
  floated: boolean;
  checkpoint(): void;
  leaveStack(key: number): void;
  setLayout(layout: { order?: number[]; hidden?: number[] }): boolean;
  send(name: string, detail: unknown): boolean;
  speak(text: string): void;
  paneName(key: number): string;
  text(key: string, values?: Record<string, unknown>): string;
  requestUpdate(): void;
}

/** Detaches a pane into a floating window that keeps its position. */
export function float(
  host: WarSplitter,
  key: number,
  x = 24,
  y = 24,
): boolean {
  const self = host as unknown as Self;
  if (!self.items[key] || self.floats.has(key)) return false;
  const at = self.order.indexOf(key);
  self.leaveStack(key);
  self.checkpoint();
  const done = self.setLayout({ hidden: [...self.closed, key] });
  if (!done) return false;
  self.floats.set(key, { x, y, at });
  self.floated = true;
  self.send('float', { pane: key, floating: true, x, y });
  self.speak(self.text('splitterFloated', { name: self.paneName(key) }));
  self.requestUpdate();
  return true;
}

/** Returns a floating pane to the place it came from. */
export function unfloat(host: WarSplitter, key: number): boolean {
  const self = host as unknown as Self;
  const pane = self.floats.get(key);
  if (!pane) return false;
  self.floats.delete(key);
  self.checkpoint();
  const order = self.order.filter((k) => k !== key);
  order.splice(Math.min(pane.at, order.length), 0, key);
  const done = self.setLayout({
    order,
    hidden: [...self.closed].filter((k) => k !== key),
  });
  self.send('float', { pane: key, floating: false, x: pane.x, y: pane.y });
  self.speak(self.text('splitterDockedBack', { name: self.paneName(key) }));
  self.requestUpdate();
  return done;
}
