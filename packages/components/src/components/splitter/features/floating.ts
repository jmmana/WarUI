import { html, type TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { WarSplitter } from '../war-splitter.js';

interface Internals {
  floats: Map<number, { x: number; y: number; at: number }>;
  items: { element?: Element | null; data: { title?: string; text?: string } }[];
  paneName(key: number): string;
  moveFloat(key: number, x: number, y: number): void;
  unfloat(key: number): boolean;
  isolate(text: string): unknown;
  text(key: string, values?: Record<string, unknown>): string;
}

/** Creates pointer drag handler to reposition a floating splitter pane. */
function createFloatDragHandler(self: Internals, key: number, pane: { x: number; y: number; at: number }) {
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
  return move;
}

/** Moves or docks back a floating splitter pane in response to keyboard arrows or Escape. */
function handleFloatKeyDown(self: Internals, key: number, pane: { x: number; y: number; at: number }, event: KeyboardEvent): void {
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
      } else if (event.key === 'Escape') self.unfloat(key)
}

function renderFloat(self: Internals, key: number): TemplateResult {
  const pane = self.floats.get(key)!;
  const name = self.paneName(key);
  const item = self.items[key]!;
  const move = createFloatDragHandler(self, key, pane);
  return html`<div
    class="float"
    part="float"
    role="dialog"
    aria-label=${name}
    data-key=${key}
    style=${styleMap({ insetInlineStart: `${pane.x}px`, top: `${pane.y}px` })}
    @keydown=${(event: KeyboardEvent) => handleFloatKeyDown(self, key, pane, event)}
    tabindex="0"
  >
    <div class="head" part="header" @pointerdown=${move}>
      <strong>${self.isolate(item.data.title ?? name)}</strong>
      <button
        type="button"
        aria-label=${self.text('splitterDockBack', { name })}
        @click=${() => self.unfloat(key)}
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
  return keys.map((key) => renderFloat(self, key));
}
