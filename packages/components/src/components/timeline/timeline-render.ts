import { html, nothing } from 'lit';
import { buildItems } from './timeline-core.js';
import type { TimelineHost } from './timeline-host.js';
import type { WarTimeline } from './war-timeline.js';

/** Executes render for WarTimeline. */
export function render(host: TimelineHost) {
  const t = host.text;
  const items = host.visible();
  if (!items.some((i) => i.id === host.active))
    host.active =
      items.find((i) => i.id === host.value)?.id ?? items[0]?.id ?? '';
  const failure = host.error || host.failure;
  const label = host.label || t.timeline;
  const labelledby = host.getAttribute('aria-labelledby');
  const external = (names: string | null) =>
    (names ?? '')
      .split(/\s+/)
      .map(
        (id) =>
          id &&
          (host.getRootNode() as Document)
            .getElementById?.(id)
            ?.textContent?.trim(),
      )
      .filter(Boolean)
      .join(' ');
  const state = failure
    ? html`<div part="state" role="alert">
        ${t.error}: ${failure}
        <button type="button" @click=${() => host.retry()}>${t.retry}</button>
      </div>`
    : host.loading && !items.length
      ? html`<div part="state" role="status">
          <slot name="loading">${t.loading}</slot>
        </div>`
      : !items.length
        ? html`<div part="state"><slot name="empty">${t.empty}</slot></div>`
        : nothing;
  const main =
    state !== nothing
      ? state
      : host.dataTable
        ? host.renderFeature('table', items)
        : html`<div
              part="scroller"
              class=${host.animation ? 'animate' : ''}
              @scroll=${host.onScroll}
              @pointerdown=${host.onPointerDown}
              @pointermove=${host.onPointerMove}
              @pointerup=${host.onPointerUp}
              @pointercancel=${host.onPointerUp}
              @wheel=${(event: WheelEvent) => {
                if (!host.scaled || !(event.ctrlKey || event.metaKey)) return;
                event.preventDefault();
                host.zoomTo(host.zoom * (event.deltaY < 0 ? 1.2 : 1 / 1.2));
              }}
            >
              ${host.canvas(items)}
            </div>
            ${host.overview ? host.renderFeature('overview', items) : nothing}`;
  const menuItem = host.items_.find((i) => i.id === host.menu);
  return html`<div
      part="base"
      role="group"
      aria-label=${external(labelledby) || host.getAttribute('aria-label') || label}
      aria-description=${external(host.getAttribute('aria-describedby')) || host.describe()}
      aria-busy=${host.loading ? 'true' : 'false'}
      @keydown=${host.onKey}
    >
      ${
        host.toolbar
          ? html`<div part="toolbar">
              <input
                type="search"
                aria-label=${t.search}
                placeholder=${t.search}
                .value=${host.search}
                @input=${(e: Event) => (host.search = (e.target as HTMLInputElement).value)}
              />
              ${
                host.scaled
                  ? html`<button
                        type="button"
                        @click=${() => host.zoomTo(host.zoom * 1.5)}
                      >
                        ${t.zoomIn}
                      </button>
                      <button
                        type="button"
                        @click=${() => host.zoomTo(host.zoom / 1.5)}
                      >
                        ${t.zoomOut}
                      </button>
                      <button type="button" @click=${() => host.fit()}>
                        ${t.fit}
                      </button>`
                  : nothing
              }
              <button type="button" @click=${() => host.goToToday()}>
                ${t.today}
              </button>
              ${(host.presets ?? []).map((p) => html`<button type="button" @click=${() => host.showDays(p.days)}>${p.label}</button>`)}
            </div>`
          : nothing
      }
      ${host.loading && items.length ? html`<div role="status">${t.loading}</div>` : nothing}
      ${
        host.showStats
          ? html`<div part="stats">
              ${host.plural(items.length)} ·
              ${Object.entries(host.getStats().byType)
                .map(([k, v]) => `${k}: ${host.number(v)}`)
                .join(' · ')}
            </div>`
          : nothing
      }
      <div class=${host.detailsPanel && host.value ? 'with-panel' : ''}>
        <div>${main}</div>
        ${host.detailsPanel && host.value ? host.details(host.value, 'panel') : nothing}
      </div>
      ${
        host.compare
          ? html`<div part="compare">
              <div part="lane-title">${host.compareLabel}</div>
              <div part="canvas">
                ${host.evenList(buildItems(host.compare).items, () => [])}
              </div>
            </div>`
          : nothing
      }
      ${host.hovered && host.detail === 'tooltip' ? host.details(host.hovered, 'popover') : nothing}
      ${host.opened && host.detail === 'popover' ? host.details(host.opened, 'panel') : nothing}
      ${
        menuItem
          ? html`<div
              part="panel menu"
              role="menu"
              aria-label=${menuItem.title}
            >
              ${host.contextActions().map(
                (action) =>
                  html`<button
                    type="button"
                    role="menuitem"
                    @click=${() => {
                      host.menu = '';
                      if (action.id === 'remove')
                        host.removeEvent(menuItem.id);
                      else if (action.id === 'edit')
                        host.editing = menuItem.id;
                      host.record('action', {
                        id: menuItem.id,
                        action: action.id,
                      });
                    }}
                  >
                    ${action.label}
                  </button>`,
              )}
              <button
                type="button"
                role="menuitem"
                @click=${() => (host.menu = '')}
              >
                ${t.close}
              </button>
            </div>`
          : nothing
      }
      ${host.textAlternative ? html`<p part="summary">${host.describe()}</p>` : nothing}
    </div>
    <div class="sr" role="status" aria-live=${host.announceLevel}>
      ${host.announcement}
    </div>`;
}
