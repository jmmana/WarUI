/** The handle that resizes the name column, by pointer or keyboard. */
import { html, type TemplateResult } from 'lit';
import { getClampedWidth } from './grid-render.js';
import type { GridContext } from './features/grid.js';

/** The width kept between both columns of at least `minColumnWidth` pixels. */
function computeWidth({ host }: GridContext, width: number): number {
  const box = host.renderRoot.querySelector<HTMLElement>('.content');
  const least = box?.clientWidth
    ? ((host.minColumnWidth ?? 0) / box.clientWidth) * 100
    : 0;
  const clamped = getClampedWidth(width);
  // Too narrow for both: half each.
  if (least > 50) return 50;
  return Math.min(100 - least, Math.max(least, clamped));
}

function setNameWidth(context: GridContext, width: number): void {
  context.host.nameWidth = Math.round(computeWidth(context, width));
}

const emitNameWidth = ({ host, emit }: GridContext) =>
  emit('name-width-change', { nameWidth: host.nameWidth });

function handleKey(context: GridContext, event: KeyboardEvent): void {
  const forward = context.isRtl() ? 'ArrowLeft' : 'ArrowRight';
  const back = context.isRtl() ? 'ArrowRight' : 'ArrowLeft';
  const widths: Record<string, number> = {
    [forward]: context.host.nameWidth + 2,
    [back]: context.host.nameWidth - 2,
    Home: 20,
    End: 75,
    Enter: 40,
  };
  if (!Object.hasOwn(widths, event.key)) return;
  event.preventDefault();
  setNameWidth(context, widths[event.key]!);
  emitNameWidth(context);
}

/** Follows the pointer until it is released. */
function handleDrag(context: GridContext, event: PointerEvent): void {
  const handle = event.currentTarget as HTMLElement;
  const box = handle.parentElement!.getBoundingClientRect();
  if (event.button !== 0 || !box.width) return;
  event.preventDefault();
  handle.setPointerCapture?.(event.pointerId);
  const move = (e: PointerEvent) => {
    const offset = context.isRtl()
      ? box.right - e.clientX
      : e.clientX - box.left;
    setNameWidth(context, (offset / box.width) * 100);
  };
  const stop = () => {
    handle.removeEventListener('pointermove', move);
    handle.removeEventListener('pointerup', stop);
    handle.removeEventListener('pointercancel', stop);
    emitNameWidth(context);
  };
  handle.addEventListener('pointermove', move);
  handle.addEventListener('pointerup', stop);
  handle.addEventListener('pointercancel', stop);
}

/** The separator between the name and value columns. */
export function renderSplitter(context: GridContext): TemplateResult {
  return html`<div
    part="splitter"
    role="separator"
    tabindex="0"
    aria-orientation="vertical"
    aria-label=${context.text('propertyGridResize')}
    aria-valuemin="20"
    aria-valuemax="75"
    aria-valuenow=${getClampedWidth(context.host.nameWidth)}
    aria-valuetext=${context.text('propertyGridSplitterText', {
      percent: getClampedWidth(context.host.nameWidth),
    })}
    @keydown=${(e: KeyboardEvent) => handleKey(context, e)}
    @pointerdown=${(e: PointerEvent) => handleDrag(context, e)}
    @dblclick=${() => {
      setNameWidth(context, 40);
      emitNameWidth(context);
    }}
  ></div>`;
}
