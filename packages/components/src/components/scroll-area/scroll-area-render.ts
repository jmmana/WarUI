import type { WarScrollAreaMessages } from './scroll-area-messages.js';
import { html, nothing } from 'lit';
import type { WarScrollAreaAxis } from './scroll-area-core.js';
import type { WarScrollAreaMarker } from './scroll-area-types.js';
import type { ScrollAreaHost } from './scroll-area-host.js';
import type { WarScrollArea } from './war-scroll-area.js';

/** Executes arrow for WarScrollArea. */
export function arrow(host: ScrollAreaHost, axis: WarScrollAreaAxis, direction: number, label: string) {
  const step = () => {
    host.scrollBy(
      axis === 'y'
        ? { top: direction * host.arrowStep }
        : { left: direction * host.arrowStep },
    );
    return true;
  };
  const glyph =
    axis === 'y'
      ? direction < 0
        ? '▲'
        : '▼'
      : direction * (host.direction === 'rtl' ? -1 : 1) < 0
        ? '◀'
        : '▶';
  return html`<button
    type="button"
    part="arrow"
    tabindex="-1"
    aria-label=${label}
    @pointerdown=${(e: PointerEvent) => {
      e.preventDefault();
      host.repeat(step);
    }}
    @click=${(e: MouseEvent) => {
      if (!e.detail) step();
    }}
  >
    ${glyph}
  </button>`;
}

/** Renders bookmark marker buttons along the vertical scrollbar track. */
function renderBarMarkers(host: ScrollAreaHost, y: boolean, t: WarScrollAreaMessages) {
  return (
        y
          ? (host.markers ?? []).map(
              (marker) =>
                html`<button
                  type="button"
                  part="marker"
                  tabindex="-1"
                  data-at=${marker.at}
                  data-color=${marker.color ?? ''}
                  title=${marker.label ?? t.marker}
                  aria-label=${marker.label ?? t.marker}
                  @click=${() => {
                    host.scrollTo({
                      top:
                        marker.at <= 1
                          ? marker.at * host.getMetrics().scrollHeight
                          : marker.at,
                    });
                    host.emit<WarScrollAreaMarker>('marker-click', marker);
                  }}
                ></button>`,
            )
          : nothing
      
  );
}

/** Executes bar for WarScrollArea. */
export function bar(host: ScrollAreaHost, axis: WarScrollAreaAxis) {
  const y = axis === 'y';
  const t = host.text;
  const a11y = host.accessibleScrollbars;
  return html`<div
    part="scrollbar scrollbar-${axis}"
    role=${a11y ? 'scrollbar' : nothing}
    aria-hidden=${a11y ? nothing : 'true'}
    aria-orientation=${a11y ? (y ? 'vertical' : 'horizontal') : nothing}
    aria-controls=${a11y ? host.uid : nothing}
    aria-label=${
      a11y ? (y ? t.scrollbarVertical : t.scrollbarHorizontal) : nothing
    }
    aria-valuemin=${a11y ? '0' : nothing}
    aria-valuemax=${a11y ? '100' : nothing}
    hidden
  >
    ${host.arrows ? host.arrow(axis, -1, y ? t.up : t.backward) : nothing}
    <div
      part="track track-${axis}"
      data-axis=${axis}
      @pointerdown=${host.onTrackDown}
    >
      <div
        part="thumb thumb-${axis}"
        data-axis=${axis}
        @pointerdown=${host.onThumbDown}
      ></div>
      ${renderBarMarkers(host, y, t)}
    </div>
    ${host.arrows ? host.arrow(axis, 1, y ? t.down : t.forward) : nothing}
  </div>`;
}

/** Renders the scrollable viewport container and slotted content wrapper. */
function renderScrollViewport(host: ScrollAreaHost, ariaLabel: string) {
  return html`
        <div
          part="viewport"
          id=${host.uid}
          role="region"
          aria-label=${ariaLabel}
          @scroll=${host.onScroll}
          @keydown=${host.onKeyDown}
          @click=${host.onClick}
          @pointerdown=${host.onPointerDown}
          @pointermove=${host.onPointerMove}
          @pointerup=${host.onPointerUp}
          @pointercancel=${host.onPointerUp}
          @dragover=${host.onDragOver}
          @drop=${host.onDragStop}
          @dragend=${host.onDragStop}
        >
          <div part="content">
            <div part="spacer">
              <slot @slotchange=${() => host.schedule(true)}></slot>
            </div>
          </div>
        </div>
  `;
}

/** Renders edge shadows, scrollbars, corner, glow, pull-to-refresh, tooltip, and loading state. */
function renderScrollOverlays(host: ScrollAreaHost) {
  return html`
        ${['top', 'bottom', 'start', 'end'].map(
          (edge) => html`<div part="edge edge-${edge}"></div>`,
        )}
        ${host.bar('y')}${host.bar('x')}
        ${host.corner ? html`<div part="corner" hidden></div>` : nothing}
        ${
          host.glow
            ? html`<div part="glow" data-edge=${host.glow}></div>`
            : nothing
        }
        ${
          host.pull || host.refreshing
            ? html`<div part="pull" role="status">
                ${host.pull || host.text.refreshing}
              </div>`
            : nothing
        }
        ${host.tip ? html`<div part="tooltip">${host.tip}</div>` : nothing}
        ${
          host.loading
            ? html`<div part="pull" role="status">${host.text.loading}</div>`
            : nothing
        }
  `;
}

/** Executes render for WarScrollArea. */
export function render(host: ScrollAreaHost) {
  const label = host.label || (host.labelledby ? '' : host.text.region);
  const labelled = host.labelledby
    ? (host.getRootNode() as Document | ShadowRoot).getElementById?.(
        host.labelledby,
      )?.textContent
    : '';
  return html`<div part="base">
      <slot name="sticky-start" part="sticky-start"></slot>
      <div
        part="area"
        @pointerenter=${() => {
          host.hovering = true;
          host.setActivity();
          host.recalculate();
        }}
        @pointerleave=${() => {
          host.hovering = false;
          host.stopAutoScroll();
          host.setActivity();
          host.recalculate();
        }}
      >
        ${renderScrollViewport(host, host.isolate(labelled?.trim() || label))}
        ${renderScrollOverlays(host)}
      </div>
      <slot name="sticky-end" part="sticky-end"></slot>
    </div>
    <div class="sr" role="status" aria-live="polite">
      ${
        host.isolateBidi
          ? html`<bdi>${host.announcement}</bdi>`
          : host.announcement
      }
    </div>`;
}
