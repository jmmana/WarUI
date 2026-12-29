/** The splitter of the description panel, for pointer and keyboard. */
import { html, type TemplateResult } from 'lit';
import {
  getPanelSizes,
  getPanelState,
  setPanelCollapsed,
} from './panel-state.js';
import type { GridContext } from './features/grid.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** At most one `resize` event in this long while dragging. */
const THROTTLE = 100;

interface Drag {
  /** The splitter the pointer went down on. */
  readonly on: EventTarget;
  readonly from: number;
  readonly size: number;
  told: number;
}

const drags = new WeakMap<WarPropertyGrid, Drag>();

/** Sets the size within its limits and says so. */
function setSize(context: GridContext, size: number, isEnd: boolean): void {
  const { host, emit } = context;
  const { min, max } = getPanelSizes(host);
  const next = Math.round(Math.max(min, Math.min(size, max)));
  getPanelState(host).size = next;
  const drag = drags.get(host);
  if (!drag || Date.now() - drag.told >= THROTTLE) {
    if (drag) drag.told = Date.now();
    emit('description-panel-resize', { size: next });
  }
  if (isEnd) emit('description-panel-resize-end', { size: next });
  host.requestUpdate();
}

/** The pointer position that grows the panel as it gets smaller. */
function getPosition(context: GridContext, event: PointerEvent): number {
  if (context.host.helpPanelPosition !== 'right') return event.clientY;
  return context.isRtl() ? -event.clientX : event.clientX;
}

function handleDragEnd(context: GridContext): void {
  const { host } = context;
  if (!drags.has(host)) return;
  drags.delete(host);
  context.emit('description-panel-resize-end', {
    size: getPanelSizes(host).size,
  });
}

function handleDrag(context: GridContext, event: PointerEvent): void {
  const drag = drags.get(context.host);
  if (!drag) return;
  // No button is down over the window: the release never arrived.
  const { buttons, clientX: x, clientY: y } = event;
  if (!buttons && x >= 0 && y >= 0 && x <= innerWidth && y <= innerHeight)
    return handleDragEnd(context);
  const options = context.host.descriptionPanel;
  // The panel or the grid went away in the middle of the drag.
  if (!options || drag.on !== event.currentTarget) {
    drags.delete(context.host);
    return;
  }
  const size = drag.size + drag.from - getPosition(context, event);
  // Well under the smallest size, the panel closes instead.
  if (
    options.snapToCollapse &&
    options.collapsible &&
    size < getPanelSizes(context.host).min - 16
  ) {
    handleDragEnd(context);
    return setPanelCollapsed(context, true);
  }
  setSize(context, size, false);
}

/** The new size a key asks for. */
function getKeySize(
  context: GridContext,
  event: KeyboardEvent,
): number | undefined {
  const { size, min, max } = getPanelSizes(context.host);
  const step = event.shiftKey ? 32 : 8;
  const isBeside = context.host.helpPanelPosition === 'right';
  const [grow, shrink] = !isBeside
    ? ['ArrowUp', 'ArrowDown']
    : context.isRtl()
      ? ['ArrowRight', 'ArrowLeft']
      : ['ArrowLeft', 'ArrowRight'];
  const sizes: Record<string, number> = {
    [grow]: size + step,
    [shrink]: size - step,
    Home: min,
    End: max,
  };
  return sizes[event.key];
}

/** The splitter, with the size and limits it announces. */
export function renderPanelSplitter(context: GridContext): TemplateResult {
  const { host, text } = context;
  const { size, min, max, unset } = getPanelSizes(host);
  return html`<div
    part="description-splitter"
    role="separator"
    tabindex="0"
    aria-orientation=${
      host.helpPanelPosition === 'right' ? 'vertical' : 'horizontal'
    }
    aria-controls="help-panel"
    aria-label=${text('propertyGridResizeDescription')}
    aria-valuenow=${size}
    aria-valuemin=${min}
    aria-valuemax=${max}
    @pointerdown=${(event: PointerEvent) => {
      event.preventDefault();
      (event.currentTarget as Element).setPointerCapture?.(event.pointerId);
      const from = getPosition(context, event);
      const on = event.currentTarget!;
      drags.set(host, { on, from, size, told: 0 });
    }}
    @pointermove=${(event: PointerEvent) => handleDrag(context, event)}
    @pointerup=${() => handleDragEnd(context)}
    @pointercancel=${() => handleDragEnd(context)}
    @lostpointercapture=${() => handleDragEnd(context)}
    @dblclick=${() => setSize(context, unset, true)}
    @keydown=${(event: KeyboardEvent) => {
      const next = getKeySize(context, event);
      if (next === undefined) return;
      event.preventDefault();
      setSize(context, next, true);
    }}
  ></div>`;
}
