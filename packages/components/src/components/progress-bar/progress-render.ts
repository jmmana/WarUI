import type * as Overlays from './features/overlays.js';
import type * as Shape from './features/shape.js';
import { html, nothing } from 'lit';
import type { ProgressPart } from './progress-model.js';
import { list, paint } from './progress-util.js';
import type { ProgressBarHost } from './progress-host.js';
import type { WarProgressBar } from './war-progress-bar.js';

/** Executes renderTrack for WarProgressBar. @exception default-path */
export function renderTrack(host: ProgressBarHost) {
  const { ratio } = host.range;
  if (host.shape === 'blocks')
    return host.feature<typeof Shape>('shape')?.cells(host as unknown as WarProgressBar) ?? nothing;
  const fill = host.zone?.color ?? host.color;
  return html`
    ${host.feature<typeof Overlays>('overlays')?.before(host as unknown as WarProgressBar)}
    ${
      host.buffer === null
        ? nothing
        : html`<span
            class="buffer"
            part="buffer"
            ${paint({ 'inline-size': host.at(host.buffer) })}
          ></span>`
    }
    ${host.feature<typeof Overlays>('overlays')?.range(host as unknown as WarProgressBar)}
    ${
      list<ProgressPart>(host.segments).length
        ? host.feature<typeof Overlays>('overlays')?.segments(host as unknown as WarProgressBar)
        : html`<span
            class="fill"
            part="fill"
            ${paint({
              ...(host.indeterminate
                ? {}
                : { 'inline-size': `${ratio * 100}%` }),
              ...(fill ? { 'background-color': host.feature<typeof Overlays>('overlays')?.resolveFillColor(fill) } : {}),
            })}
          ></span>`
    }
    ${host.feature<typeof Overlays>('overlays')?.after(host as unknown as WarProgressBar)}
    ${
      host.textPosition === 'inside' && !host.indeterminate
        ? html`<span class="inside" aria-hidden="true"
            ><span>${host.display}</span></span
          >`
        : nothing
    }
  `;
}

/** Computes accessibleName for WarProgressBar. @exception default-path */
export function accessibleName(host: ProgressBarHost): string {
  return (
    host.label ||
    host.getAttribute('aria-label') ||
    host.heading ||
    host.text('progressBarLabel')
  );
}

/** Renders the progress bar header row, description, and circular arc when selected. */
function renderProgressHeader(host: ProgressBarHost, head: unknown, state: string, arc: boolean, glyphs: Record<string, string>) {
  return html`
    ${
      head
        ? html`<div class="head">
            <span class="heading" part="heading"
              ><slot name="label"><bdi>${host.heading}</bdi></slot></span
            >
            <span class="value" part="value" aria-hidden="true">
              ${
                host.showStateIcon
                  ? html`<slot name="icon">${glyphs[state] ?? ''}</slot>`
                  : nothing
              }
              ${host.showValue && !host.indeterminate ? host.display : ''}
            </span>
          </div>`
        : nothing
    }
    ${
      host.description && !host.minimal
        ? html`<div class="description" id="description">
            <bdi>${host.description}</bdi>
          </div>`
        : nothing
    }
    ${arc ? (host.feature<typeof Shape>('shape')?.arc(host as unknown as WarProgressBar) ?? nothing) : nothing}
  `;
}

/** Renders the interactive/accessible track container with ARIA progressbar/meter/slider attributes. @exception default-path */
function renderProgressTrackBox(host: ProgressBarHost, min: number, max: number, now: number, state: string, arc: boolean) {
  return html`
    <div
      class=${arc ? 'sr-only' : host.shape === 'blocks' ? 'track cells' : 'track'}
      part="track"
      data-testid="progress-track"
      role=${
        host.interactive
          ? 'slider'
          : host.semantics === 'meter'
            ? 'meter'
            : 'progressbar'
      }
      tabindex=${host.interactive ? (host.disabled ? '-1' : '0') : nothing}
      aria-label=${host.accessibleName}
      aria-describedby=${
        host.description && !host.minimal ? 'description' : nothing
      }
      aria-valuemin=${min}
      aria-valuemax=${max}
      aria-valuenow=${host.indeterminate ? nothing : now}
      aria-valuetext=${host.valueText}
      aria-busy=${state === 'indeterminate' || state === 'active'}
      aria-disabled=${host.disabled ? 'true' : nothing}
      aria-orientation=${host.interactive ? host.orientation : nothing}
      ?data-indeterminate=${host.indeterminate}
      @keydown=${host.keydown}
      @pointerdown=${host.pointer}
    >
      ${arc ? nothing : host.renderTrack()}
    </div>
  `;
}

/** Executes render for WarProgressBar. @exception default-path */
export function render(host: ProgressBarHost) {
  const { min, max, now } = host.range;
  const state = host.state;
  const arc = host.shape === 'circle' || host.shape === 'semicircle';
  const glyphs: Record<string, string> = {
    complete: '✓',
    error: '!',
    paused: '‖',
    cancelled: '×',
  };
  const head =
    !host.minimal &&
    (host.heading ||
      host.showValue ||
      host.showStateIcon ||
      host.querySelector('[slot="label"]'));
  return html`
      ${renderProgressHeader(host, head, state, arc, glyphs)}
      ${renderProgressTrackBox(host, min, max, now, state, arc)}
    ${
      host.status === 'error'
        ? html`<div class="status" part="status">! ${host.failure}</div>`
        : nothing
    }
    ${
      host.statusText
        ? html`<div class="note" role="status">
            <bdi>${host.statusText}</bdi>
          </div>`
        : nothing
    }
    ${host.minimal ? nothing : host.renderFeature('meta')}
    ${
      host.caption && !host.minimal
        ? html`<div class="caption"><bdi>${host.caption}</bdi></div>`
        : nothing
    }
    ${host.renderFeature('lists')} ${host.renderFeature('actions')}
    <slot></slot>
    <span class="sr-only" role="status" aria-atomic="true"
      >${host.announcement}</span
    >
  `;
}
