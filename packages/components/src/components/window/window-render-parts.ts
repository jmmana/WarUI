import { html, nothing } from 'lit';
import type { WarWindowLifecycleDetail } from './window-types.js';
import { EDGES } from './window-constants.js';
import type { WindowHost } from './window-host.js';

/** Renders the header: icon, titles, badges, actions slot and window controls. */
export function renderHeader(host: WindowHost, id: (part: string) => unknown) {
  return html`      <header
        part="header"
        data-testid=${id('header')}
        tabindex=${host.keyboardMove || host.mode ? '0' : nothing}
        @dblclick=${(event: Event) => {
          if (
            !host.buttons.includes('maximize') ||
            (event.composedPath()[0] as Element).closest('button')
          )
            return;
          if (host.windowState === 'maximized') host.restore('user');
          else host.maximize('user');
        }}
      >
        <slot name="icon">
          ${
            host.icon
              ? html`<span aria-hidden="true">${host.icon}</span>`
              : nothing
          }
        </slot>
        <div class="titles">
          <slot name="header">
            <div class="heading" part="heading" title=${host.heading}>
              <bdi>${host.heading}</bdi>
            </div>
            ${
              host.subtitle
                ? html`<div class="subtitle" part="subtitle">
                    ${host.subtitle}
                  </div>`
                : nothing
            }
          </slot>
        </div>
        ${host.renderFeature('status', 'badges')}
        <div class="actions" part="actions">
          <slot name="actions"></slot>
        </div>
        ${host.controls()}
      </header>`;
}

/** Renders the loading, load-error and failure notices with their retry buttons. */
function renderLoadStatus(host: WindowHost) {
  return html`        ${
          host.loadState === 'loading'
            ? html`<div class="status" role="status">
                ${host.text('windowLoading')}
              </div>`
            : host.loadState === 'error'
              ? html`<div class="status" role="alert">
                  ${host.text('windowLoadError')}
                  <button type="button" @click=${() => host.retry()}>
                    ${host.text('windowRetry')}
                  </button>
                </div>`
              : nothing
        }
        ${
          host.failure
            ? html`<div class="status" role="alert">
                ${host.text('windowError')}
                <button
                  type="button"
                  @click=${() => {
                    host.failure = null;
                    host.requestUpdate();
                    host.emit<WarWindowLifecycleDetail>('retry', {
                      cause: 'user',
                    });
                  }}
                >
                  ${host.text('windowRetry')}
                </button>
              </div>`
            : nothing
        }`;
}

/** Renders the resize grips on each edge when the window can be resized. */
export function renderGrips(host: WindowHost) {
  return host.resizable && host.windowState === 'normal' && !host.collapsed
        ? EDGES.map(
            (edge) =>
              html`<div
                class="grip ${edge}"
                part="grip"
                data-edge=${edge}
                @pointerdown=${(event: PointerEvent) =>
                  host.onGripPointer(edge, event)}
              ></div>`,
          )
        : nothing;
}

/** Renders the body: busy overlay, load status, iframe and the content slots. */
export function renderBody(host: WindowHost, id: (part: string) => unknown, name: string) {
  return html`
      <div
        class="body"
        part="body"
        data-testid=${id('body')}
        role="group"
        aria-label=${name}
      >
        ${host.renderFeature('status', 'busy')}
        ${renderLoadStatus(host)}
        ${host.renderFeature('iframe')}
        <slot ?hidden=${!!host.failure}>
          <slot name="empty"></slot>
        </slot>
      </div>
  `;
}

/** Renders the text alternative and the polite announcement region. */
export function renderLiveRegions(host: WindowHost) {
  return html`
    <div
      id="description"
      part="text-alternative"
      class=${host.textAlternative === 'visible' ? 'alt' : 'sr'}
      ?hidden=${host.textAlternative === 'none' || !host.shown}
    >
      ${host.description} ${host.shown ? host.describe() : ''}
    </div>
    <div class="sr" role="status" aria-live="polite">
      ${host.announcement}
    </div>
  `;
}
