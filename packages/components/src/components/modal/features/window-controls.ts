/**
 * Modal move, resize, minimize, maximize and size persistence controls.
 * Roadmap IDs: MODA-A02-F07, MODA-A02-F08, MODA-A02-F09, MODA-A02-F12.
 */
import { css, html, nothing, type TemplateResult } from 'lit';
import type { WarModal } from '../war-modal.js';
import type { ModalInternals } from './internals.js';

const internal = (host: WarModal) => host as unknown as ModalInternals;

export const styles = css`
  header[data-drag] {
    cursor: move;
    touch-action: none;
    user-select: none;
  }
  .resize {
    position: absolute;
    inset-block-end: 0;
    inset-inline-end: 0;
    cursor: nwse-resize;
    touch-action: none;
    border: 0;
  }
  dialog[data-minimized] {
    --war-modal-width: 18rem;
    height: auto;
    margin: auto auto var(--_gap) var(--_gap);
  }
  dialog[data-minimized] :is(.hero, .body, footer, .resize) {
    display: none;
  }
`;

export function drag(
  host: WarModal,
  event: PointerEvent,
  apply: (x: number, y: number) => void,
): void {
  const target = event.target as HTMLElement;
  if (event.button > 0 || target.closest('button:not(.resize)')) return;
  const doc = host.ownerDocument;
  let { clientX, clientY } = event;
  const move = (next: PointerEvent) => {
    apply(next.clientX - clientX, next.clientY - clientY);
    ({ clientX, clientY } = next);
  };
  const stop = () => {
    doc.removeEventListener('pointermove', move);
    doc.removeEventListener('pointerup', stop);
  };
  doc.addEventListener('pointermove', move);
  doc.addEventListener('pointerup', stop);
}

export function arrows(
  event: KeyboardEvent,
  apply: (x: number, y: number) => void,
): void {
  const delta: Record<string, [number, number]> = {
    ArrowLeft: [-16, 0],
    ArrowRight: [16, 0],
    ArrowUp: [0, -16],
    ArrowDown: [0, 16],
  };
  const step = delta[event.key];
  if (!step) return;
  event.preventDefault();
  apply(...step);
}

export function restoreSize(host: WarModal): void {
  const self = internal(host);
  const saved = self.store('size');
  if (!saved) return;
  const [width, height] = saved.split('x').map(Number);
  if (width && height) {
    self.box = { width, height };
    self.requestUpdate();
  }
}

function windowButton(
  host: WarModal,
  state: 'minimized' | 'maximized',
  glyph: string,
): TemplateResult {
  const self = internal(host);
  const active = host.view === state;
  const key = active
    ? 'restore'
    : state === 'minimized'
      ? 'minimize'
      : 'maximize';
  return html`<button
    part=${state === 'minimized' ? 'minimize' : 'maximize'}
    type="button"
    aria-label=${self.text(key)}
    @click=${() => {
      host.view = active ? 'normal' : state;
    }}
  >
    <span aria-hidden="true">${active ? '❐' : glyph}</span>
  </button>`;
}

export function render(
  host: WarModal,
  where: 'header' | 'resize',
  full?: boolean,
) {
  const self = internal(host);
  if (where === 'header') {
    const draggable = host.movable && host.view !== 'maximized';
    return html`${
      draggable
        ? html`<button
            part="move"
            type="button"
            aria-label=${self.text('move')}
            @keydown=${(event: KeyboardEvent) =>
              arrows(event, (x, y) => self.moveBy(x, y))}
            @dblclick=${() => self.resetPosition()}
          >
            <span aria-hidden="true">✥</span>
          </button>`
        : nothing
    }${host.minimizable ? windowButton(host, 'minimized', '▁') : nothing}${
      host.maximizable ? windowButton(host, 'maximized', '□') : nothing
    }`;
  }
  if (!host.resizable || full) return nothing;
  return html`<button
    class="resize"
    part="resize"
    type="button"
    aria-label=${self.text('resize')}
    @pointerdown=${(event: PointerEvent) =>
      drag(host, event, (x, y) => self.resizeBy(x, y))}
    @keydown=${(event: KeyboardEvent) =>
      arrows(event, (x, y) => self.resizeBy(x, y))}
  >
    <span aria-hidden="true">◢</span>
  </button>`;
}
