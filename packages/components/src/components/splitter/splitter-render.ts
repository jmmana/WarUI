import { html, nothing, type TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { Info } from './splitter-types.js';
import type { SplitterHost } from './splitter-host.js';
import type { WarSplitter } from './war-splitter.js';

/** Executes valueOf for WarSplitter. */
export function valueOf(host: SplitterHost, divider: number): number {
  const before = host.pixels.slice(0, divider + 1).reduce((a, b) => a + b, 0);
  return Math.round((before / (host.total || 1)) * 100);
}

/** Renders divider grip, collapse toggle button, and live percentage tooltip. */
function renderDividerControls(host: SplitterHost, value: number, collapsible: Info | undefined, gone: boolean | undefined) {
  return html`
    ${
      host.grip === 'none'
        ? nothing
        : html`<span class="grip" part="grip" data-grip=${host.grip}>
            ${host.gripText || html`<i></i><i></i><i></i>`}
          </span>`
    }
    ${
      host.collapseButtons && collapsible
        ? html`<span class="toggles">
            <button
              type="button"
              aria-label=${host.text(
                gone ? 'splitterExpand' : 'splitterCollapse',
                { name: host.paneName(collapsible.key) },
              )}
              aria-expanded=${gone ? 'false' : 'true'}
              @click=${() => host.toggle(collapsible.key, 'button')}
            >
              ${gone ? '+' : '−'}
            </button>
          </span>`
        : nothing
    }
    ${
      host.showSize
        ? html`<span class="tip" role="tooltip">${host.format(value)}%</span>`
        : nothing
    }
  `;
}

/** Executes divider for WarSplitter. */
export function divider(host: SplitterHost, index: number, list: Info[]): TemplateResult {
  const vertical = host.currentOrientation === 'vertical';
  const before = list[index]!;
  const after = list[index + 1]!;
  const locked = host.locked(index);
  const value = host.valueOf(index);
  const collapsible = [before, after].find((item) => item.data.collapsible);
  const gone =
    collapsible &&
    (host.collapsed.has(collapsible.key) || host.auto.has(collapsible.key));
  return html`<div
    class="divider"
    part="divider"
    role="separator"
    tabindex="0"
    data-divider=${index}
    ?data-dragging=${host.drag?.divider === index}
    aria-orientation=${vertical ? 'horizontal' : 'vertical'}
    aria-label=${host.text('splitterDivider', {
      before: host.paneName(before.key),
      after: host.paneName(after.key),
    })}
    aria-valuenow=${value}
    aria-valuemin="0"
    aria-valuemax="100"
    aria-valuetext=${host.text('splitterValue', {
      percent: host.format(value),
    })}
    aria-disabled=${locked ? 'true' : 'false'}
    @pointerdown=${(event: PointerEvent) => host.onPointerDown(event, index)}
    @pointermove=${(event: PointerEvent) => host.onPointerMove(event)}
    @pointerup=${(event: PointerEvent) => host.onPointerUp(event)}
    @pointercancel=${() => host.endDrag(true)}
    @keydown=${(event: KeyboardEvent) => host.onKeydown(event, index)}
    @dblclick=${() => host.onDblClick(index)}
  >
    ${renderDividerControls(host, value, collapsible, gone)}
  </div>`;
}

/** Renders the panes container with dividers, drawer pane, floats, and resize ghost. */
function renderSplitterTrack(host: SplitterHost, list: Info[], drawerPane: Info | undefined, vertical: boolean) {
  return (
      html`<div
        class="panes ${host.hasAttribute('animate') ? 'animate' : ''}"
        part="panes"
        data-orientation=${vertical ? 'vertical' : 'horizontal'}
        ?data-resizing=${host.drag !== null}
      >
        ${list.map(
          (item, i) =>
            html`${host.pane(item, i)}${
              i < list.length - 1 ? host.divider(i, list) : nothing
            }`,
        )}
        ${drawerPane ? host.pane(drawerPane, 0, true) : nothing}
        ${host.renderFeature('floating', [...host.floats.keys()])}
        ${
          host.ghost === null
            ? nothing
            : html`<div
                class="ghost"
                part="ghost"
                style=${styleMap(
                  vertical
                    ? { top: `${host.ghost}px` }
                    : { insetInlineStart: `${host.ghost}px` },
                )}
              ></div>`
        }
      </div>`
  );
}

/** Renders buttons to reopen closed splitter panes. */
function renderClosedRestoreBar(host: SplitterHost, closed: number[]) {
  return (
      closed.length
        ? html`<div class="restore">
            ${closed.map(
              (key) =>
                html`<button type="button" @click=${() => host.reopen(key)}>
                  ${host.text('splitterReopen', { name: host.paneName(key) })}
                </button>`,
            )}
          </div>`
        : nothing
      );
}

/** Executes render for WarSplitter. */
export function render(host: SplitterHost): TemplateResult {
  const list = host.shown;
  const empty = !host.items.length;
  const status = host.error
    ? host.renderStatus(false)
    : host.loading || empty
      ? host.renderStatus(empty)
      : null;
  const vertical = host.currentOrientation === 'vertical';
  const drawerPane = host.drawer ? host.items[0] : undefined;
  const closed = [...host.closed];
  const body = html`<div
    class="root"
    role="group"
    aria-label=${host.label || host.text('splitterLabel')}
    @keydown=${host.onPanesKey}
  >
    ${
      drawerPane
        ? html`<button
            type="button"
            aria-expanded=${host.drawerOpen ? 'true' : 'false'}
            @click=${() => host.toggleDrawer()}
          >
            ${host.paneName(drawerPane.key)}
          </button>`
        : nothing
    }
    ${
      status ?? renderSplitterTrack(host, list, drawerPane, vertical)
    }
    ${renderClosedRestoreBar(host, closed)}
    ${host.renderExtras()}
  </div>`;
  return host.kit(body);
}
