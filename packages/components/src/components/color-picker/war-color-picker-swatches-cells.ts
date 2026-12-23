import { html, nothing } from 'lit';
import type { SwatchContext, GridLayout, SwatchEntry } from './war-color-picker-swatches-layout.js';
import { type Section, shown, nameOf, tipOf } from './war-color-picker-swatches-appearance.js';
import { nextIndex, isRtl, focusSwatch, select } from './war-color-picker-swatches-select.js';
import { type WarColorPickerSwatch, rec, cssHex } from './war-color-picker-swatches-internals.js';
import { moveCustom, removeCustom, dragCustom } from './war-color-picker-swatches-custom.js';
import { selectNone } from './war-color-picker-swatches-grid.js';
import { selectToken } from './war-color-picker-swatches-tokens.js';

/** Moves focus from a gap cell to the next real swatch, or undefined. */
function skipGaps(
  ctx: SwatchContext,
  sec: Section,
  layout: GridLayout,
  e: KeyboardEvent,
  start: number,
  local: number,
): number {
  const { host, wrap } = ctx;
  let target = start;
  for (let n = 0; sec.items[target] === 'gap' && n < sec.items.length; n++)
    target =
      nextIndex(
        e.key,
        e.ctrlKey || e.metaKey,
        target,
        sec.items.length,
        layout.colsHere,
        wrap,
        isRtl(host),
      ) ?? local;
  return target;
}


/** Handles arrow, Home/End, reorder and delete keys on one swatch. */
function handleSwatchKey(
  ctx: SwatchContext,
  sec: Section,
  layout: GridLayout,
  e: KeyboardEvent,
  local: number,
  sw: WarColorPickerSwatch | undefined,
): void {
  const { host, view, wrap, hide } = ctx;
  const i = layout.base + local;
  if (e.key === 'Escape' && view.tip !== undefined) {
    e.stopPropagation();
    hide();
    return;
  }
  const to = nextIndex(
    e.key,
    e.ctrlKey || e.metaKey,
    local,
    sec.items.length,
    layout.colsHere,
    wrap,
    isRtl(host),
  );
  if (
    e.altKey &&
    sec.source === 'custom' &&
    rec(host).allowCustomReorder &&
    (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
  ) {
    e.preventDefault();
    const dir = (e.key === 'ArrowRight' ? 1 : -1) * (isRtl(host) ? -1 : 1);
    if (moveCustom(host, local, local + dir)) focusSwatch(host, i + dir);
    return;
  }
  if (
    (e.key === 'Delete' || e.key === 'Backspace') &&
    sec.source === 'custom' &&
    sw
  ) {
    e.preventDefault();
    removeCustom(host, local);
    return;
  }
  if (to === undefined) return;
  e.preventDefault();
  const target = skipGaps(ctx, sec, layout, e, to, local);
  if (sec.items[target] === 'gap') return;
  if (target !== local) focusSwatch(host, layout.base + target);
}


/** Renders the custom template, check mark and tooltip inside a swatch button. */
function renderSwatchContent(
  ctx: SwatchContext,
  sw: WarColorPickerSwatch | undefined,
  checked: boolean,
  i: number,
  text: string,
) {
  const { host, view, template, indicator, tips } = ctx;
  return html`${
    template && sw
      ? (() => {
          try {
            return template({
              color: cssHex(sw.color),
              label: sw.label,
              index: sw.index,
              selected: checked,
              focused: view.focus === i,
              paletteId: sw.paletteId,
            });
          } catch {
            return nothing;
          }
        })()
      : nothing
  }
    ${
      checked && indicator !== 'none'
        ? html`<span class="mark" aria-hidden="true"
            >${indicator === 'check' ? '✓' : ''}</span
          >`
        : nothing
    }
    ${
      tips && view.tip === i
        ? html`<span class="tip" role="tooltip" id=${`${host.panelId}-tip`}
            >${text}</span
          >`
        : nothing
    }`;
}


/** Resolves the label, tooltip text and checked state of a swatch entry. */
function describeSwatch(
  ctx: SwatchContext,
  entry: Exclude<SwatchEntry, 'gap'>,
) {
  const { host, pickedSw, noneActive } = ctx;
  const isNone = entry === 'none';
  const sw = isNone ? undefined : entry;
  const name = isNone
    ? shown(rec(host).noColorLabel, 'No color')
    : nameOf(host, sw!);
  const text = isNone ? name : tipOf(host, sw!);
  const checked = isNone ? noneActive : sw === pickedSw;
  return { isNone, sw, name, text, checked };
}


/** Tracks swatch focus and shows its tooltip. */
function handleSwatchFocus(ctx: SwatchContext, i: number): void {
  const { host, view, tips, show } = ctx;
  if (view.focus !== i) {
    view.focus = i;
    host.event('focusedSwatchChange', { index: i });
  }
  if (tips) show(i, 0);
}


/** Renders the row header cell at the start of a matrix row. */
function renderRowHead(layout: GridLayout, local: number) {
  const { colsHere, heads, rowNames } = layout;
  return heads && local % colsHere === 0
    ? html`<span role="rowheader" class="rh"
        >${rowNames[local / colsHere]}</span
      >`
    : nothing;
}


/** Renders one swatch, none or gap cell of a grid. */
export function renderSwatchCell(
  ctx: SwatchContext,
  sec: Section,
  layout: GridLayout,
  entry: SwatchEntry,
  local: number,
) {
  const { host, view, tips, delay, tabIndex, hide, show } = ctx;
  const { base, isMatrix } = layout;
  const i = base + local;
  const rowHead = renderRowHead(layout, local);
  if (entry === 'gap')
    return html`${rowHead}<span
        class="gap"
        role="gridcell"
        aria-hidden="true"
      ></span>`;
  const { isNone, sw, name, text, checked } = describeSwatch(ctx, entry);
  return html`${rowHead}<button
      type="button"
      class=${`sw${isNone ? ' none' : ''}`}
      role=${isMatrix ? 'gridcell' : 'radio'}
      data-i=${i}
      data-local=${local}
      data-a=${sw && sw.color.a < 1 && rec(host).showCheckerboard !== false ? '' : nothing}
      aria-checked=${isMatrix ? nothing : checked ? 'true' : 'false'}
      aria-selected=${isMatrix ? (checked ? 'true' : 'false') : nothing}
      aria-label=${name}
      aria-describedby=${tips && view.tip === i && text !== name ? `${host.panelId}-tip` : nothing}
      tabindex=${i === tabIndex ? '0' : '-1'}
      ?disabled=${host.disabled}
      @click=${() => (isNone ? selectNone(host) : sw!.token ? selectToken(host, sw!) : select(host, sw!, sec.source ?? 'preset'))}
      @pointerenter=${() => tips && show(i, delay)}
      @pointerleave=${hide}
      @pointerdown=${(e: PointerEvent) => {
        if (sec.source === 'custom') dragCustom(host, e, local);
        if (tips && e.pointerType === 'touch') show(i, 500);
      }}
      @pointerup=${(e: PointerEvent) =>
        e.pointerType === 'touch' && window.clearTimeout(view.timer)}
      @focus=${() => handleSwatchFocus(ctx, i)}
      @keydown=${(e: KeyboardEvent) =>
        handleSwatchKey(ctx, sec, layout, e, local, sw)}
    >
      ${renderSwatchContent(ctx, sw, checked, i, text)}
    </button>`;
}
