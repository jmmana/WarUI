import { renderStyleElement } from '../../base/style-element.js';
import { html, nothing, type TemplateResult } from 'lit';
import type { SwatchesHost } from './features.js';
import { type SwatchContext, type GridLayout, collapsed, type SwatchTemplate, createTooltipControls, warnOnTemplateControls, resolvePickedSwatch, resolveTabState, computeTabIndex, buildSwatchCss, activeTab } from './war-color-picker-swatches-layout.js';
import { type Section, type View, viewOf, shown } from './war-color-picker-swatches-appearance.js';
import { rec, type WarColorPickerSwatch, num, strOf } from './war-color-picker-swatches-internals.js';
import { renderSwatchCell } from './war-color-picker-swatches-cells.js';
import { customControls } from './war-color-picker-swatches-custom.js';
import { sectionsOf } from './war-color-picker-swatches-sections.js';
import { searchState, filterSections, searchBox } from './war-color-picker-swatches-search.js';

/** Renders one section as a radiogroup or a matrix grid. */
function renderGrid(ctx: SwatchContext, sec: Section) {
  const { host, secs, view, cols, hide } = ctx;
  const m = sec.matrix;
  const colNames = m ? (m.byHue ? m.shades : m.hues) : [];
  const layout: GridLayout = {
    base: secs
      .slice(0, secs.indexOf(sec))
      .reduce((n, x) => n + x.items.length, 0),
    colsHere: m ? (m.byHue ? m.shades.length : m.hues.length) : cols,
    heads: Boolean(m && rec(host).showScaleHeaders !== false),
    rowNames: m ? (m.byHue ? m.hues : m.shades) : [],
    isMatrix: Boolean(m),
  };
  return html`<div
    class=${`swatches${sec.source === 'custom' ? ' custom-grid' : ''}${m ? ' matrix' : ''}`}
    data-sec=${sec.id ?? ''}
    role=${m ? 'grid' : 'radiogroup'}
    aria-label=${sec.name ?? 'Preset colors'}
    @focusout=${(e: FocusEvent) => {
      if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node))
        view.focus = undefined;
      hide();
    }}
  >
    ${
      layout.heads
        ? html`<span class="corner"></span>${colNames.map(
              (c) => html`<span role="columnheader" class="ch">${c}</span>`,
            )}`
        : nothing
    }
    ${sec.items.map((entry, local) =>
      renderSwatchCell(ctx, sec, layout, entry, local),
    )}
  </div>`;
}


/** Renders a named section with an optional collapsible heading. */
function renderGroup(ctx: SwatchContext, sec: Section) {
  const { host } = ctx;
  if (sec.id === undefined || !sec.name) return renderGrid(ctx, sec);
  const closed = collapsed.get(host) ?? new Set<string>();
  const extra = sec.source === 'custom' ? customControls(host) : nothing;
  const open = !closed.has(sec.id);
  const id = `${host.panelId}-g-${sec.id}`;
  return html`<div class="group" role="group" aria-labelledby=${id}>
    ${
      rec(host).collapsibleGroups
        ? html`<button
            type="button"
            id=${id}
            class="gh"
            aria-expanded=${open ? 'true' : 'false'}
            aria-controls=${`${id}-body`}
            @click=${() => {
              const set = collapsed.get(host) ?? new Set<string>();
              if (set.has(sec.id!)) set.delete(sec.id!);
              else set.add(sec.id!);
              collapsed.set(host, set);
              host.requestUpdate();
            }}
          >
            ${sec.name}
          </button>`
        : html`<h4 id=${id} class="gh">${sec.name}</h4>`
    }
    <div id=${`${id}-body`} ?hidden=${!open}>${renderGrid(ctx, sec)}${extra}</div>
  </div>`;
}


/** Moves between palette tabs with the arrow, Home and End keys. */
function handleTabKey(
  host: SwatchesHost,
  named: Section[],
  sec: Section,
  e: KeyboardEvent,
): void {
  const at = named.indexOf(sec);
  const to =
    e.key === 'ArrowRight'
      ? (at + 1) % named.length
      : e.key === 'ArrowLeft'
        ? (at + named.length - 1) % named.length
        : e.key === 'Home'
          ? 0
          : e.key === 'End'
            ? named.length - 1
            : -1;
  if (to < 0) return;
  e.preventDefault();
  switchTab(host, named[to]!.id!);
  void host.updateComplete.then(() =>
    host.shadowRoot
      ?.querySelector<HTMLElement>(`[data-tab="${named[to]!.id}"]`)
      ?.focus(),
  );
}


/** Renders the palette tab list, or nothing for fewer than two palettes. */
function renderTabs(
  host: SwatchesHost,
  named: Section[],
  active: Section | undefined,
) {
  if (named.length < 2) return nothing;
  return html`<div role="tablist" aria-label="Palettes" class="tabs">
    ${named.map(
      (sec) =>
        html`<button
          type="button"
          role="tab"
          data-tab=${sec.id!}
          aria-selected=${sec === active ? 'true' : 'false'}
          tabindex=${sec === active ? '0' : '-1'}
          @click=${() => switchTab(host, sec.id!)}
          @keydown=${(e: KeyboardEvent) => handleTabKey(host, named, sec, e)}
        >
          ${sec.name}
        </button>`,
    )}
  </div>`;
}


/** Collects the per-render settings and handlers shared by the swatch cells. */
function createSwatchContext(
  host: SwatchesHost,
  secs: Section[],
  view: View,
  cols: number,
  template: SwatchTemplate | undefined,
  pick: {
    tabIndex: number;
    pickedSw: WarColorPickerSwatch | undefined;
    noneActive: boolean;
  },
): SwatchContext {
  const { hide, show } = createTooltipControls(host, view);
  return {
    host,
    secs,
    view,
    cols,
    tips: rec(host).swatchTooltip !== false,
    delay: num(host, 'swatchTooltipDelay', 300),
    wrap: strOf(rec(host).keyboardWrap, 'none'),
    template,
    ...pick,
    indicator: strOf(rec(host).selectedIndicator, 'check'),
    hide,
    show,
  };
}

/** Renders the swatches panel, or nothing without swatches. */
export function render(host: SwatchesHost): TemplateResult | undefined {
  const only = Boolean(rec(host).swatchOnly);
  const searching = Boolean(rec(host).swatchSearch);
  const all0 = sectionsOf(host);
  const query = searching ? (searchState.get(host) ?? '') : '';
  const secs = query ? filterSections(host, all0, query) : all0;
  if (all0.length === 0 && !searching)
    return only ? html`<p role="status">No swatches available.</p>` : undefined;
  if (secs.length === 0)
    return html`<section data-panel="swatches" aria-label="Swatches">
      ${searchBox(host, 0, query)}
    </section>`;
  const template = rec(host).swatchTemplate as SwatchTemplate | undefined;
  if (template) warnOnTemplateControls(host);
  const flat = secs.flatMap((s) => s.items);
  const all = flat.filter(
    (x): x is WarColorPickerSwatch => typeof x === 'object',
  );
  const cols = Math.max(1, Math.trunc(num(host, 'swatchColumns', 8)));
  const noneActive = Boolean(rec(host).showNoColor) && isNoColor(host);
  const pickedSw = resolvePickedSwatch(host, all, noneActive);
  const view = viewOf(host);
  const { named, tabbed, active, visible } = resolveTabState(host, secs, pickedSw);
  const tabIndex = computeTabIndex(view, flat, secs, visible, pickedSw, noneActive);
  const pick = { tabIndex, pickedSw, noneActive };
  const css = buildSwatchCss(host, secs, flat, cols);
  const ctx = createSwatchContext(host, secs, view, cols, template, pick);
  return html`<section data-panel="swatches" aria-label="Swatches">
    ${renderStyleElement(`
      ${css}
    `)}
    ${searching ? searchBox(host, all.length, query) : nothing}
    ${tabbed ? renderTabs(host, named, active) : nothing}
    ${
      tabbed
        ? html`<div role="tabpanel" aria-label=${active!.name!}>
            ${renderGrid(ctx, active!)}
          </div>`
        : visible.map((sec) => renderGroup(ctx, sec))
    }
  </section>`;
}

function switchTab(host: SwatchesHost, id: string): void {
  if (rec(host).activePaletteId === undefined) activeTab.set(host, id);
  host.event('activePaletteChange', { id });
  host.requestUpdate();
}

export const isNoColor = (host: SwatchesHost): boolean => {
  const value = shown(rec(host).noColorValue, 'transparent');
  return value === 'transparent'
    ? host.color.a === 0
    : host.currentValue === value;
};

export function selectNone(host: SwatchesHost): void {
  if (host.disabled || host.readonly) return;
  const value = shown(rec(host).noColorValue, 'transparent');
  if (!rec(host).showAlpha)
    host.warn(
      'showNoColor needs showAlpha so a transparent value can be kept.',
    );
  host.setColor(host.parseAny(value) ?? { ...host.color, a: 0 });
  host.event('swatchSelect', {
    color: value,
    index: -1,
    source: 'none',
  });
}
