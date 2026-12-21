import type * as Layout from './features/layout.js';
import type * as WindowControls from './features/window-controls.js';
import { html, nothing } from 'lit';
import type { ModalHost } from './modal-host.js';
import type { WarModal } from './war-modal.js';

/** Executes renderHeader for WarModal. @exception default-path */
export function renderHeader(host: ModalHost) {
  const draggable = host.movable && host.view !== 'maximized';
  return html`<header
    part="header"
    ?data-drag=${draggable}
    @pointerdown=${(event: PointerEvent) => {
      if (draggable)
        host.feature<typeof WindowControls>('windowControls')?.drag(
          host as unknown as WarModal,
          event,
          (x, y) => host.moveBy(x, y),
        );
      host.feature<typeof Layout>('layout')?.swipeStart(host as unknown as WarModal, event);
    }}
  >
    ${host.renderFeature('chrome', 'icon')}
    <div class="titles">
      ${
        host.heading
          ? html`<h2 part="title" id="title" dir="auto">${host.heading}</h2>`
          : nothing
      }
      ${
        host.subtitle
          ? html`<p part="subtitle" id="subtitle">${host.subtitle}</p>`
          : nothing
      }
      <slot name="header"></slot>
    </div>
    ${host.renderFeature('chrome', 'badge')}
    ${host.renderFeature('windowControls', 'header')}
    ${
      host.hideClose
        ? nothing
        : html`<button
            part="close"
            type="button"
            aria-label=${host.closeLabel || host.text('close')}
            ?disabled=${host.busy}
            @click=${() => host.dismiss('close-button')}
          >
            <span aria-hidden="true">×</span>
          </button>`
    }
  </header>`;
}

/** Renders the modal validation error summary list when errors exist. @exception default-path */
function renderBodyErrors(host: ModalHost): unknown {
  return host.errors.length
    ? html`<div class="errors" part="errors" role="alert">
        <strong>${host.text('errors', { count: host.errors.length })}</strong>
        <ul>
          ${host.errors.map(
            (error) =>
              html`<li>
                <button type="button" @click=${() => error.field.focus()}>
                  ${error.message}
                </button>
              </li>`,
          )}
        </ul>
      </div>`
    : nothing;
}

/** Renders the modal loader failure banner and retry button when failed. @exception default-path */
function renderBodyFailure(host: ModalHost): unknown {
  return host.failure !== undefined
    ? html`<div class="failure" part="failure" role="alert">
        ${host.failure instanceof Error ? host.failure.message : host.text('failed')}
        ${host.loader
          ? html`<button type="button" @click=${() => host.retry()}>
              ${host.text('retry')}
            </button>`
          : nothing}
      </div>`
    : nothing;
}

/** Executes renderBody for WarModal. */
export function renderBody(host: ModalHost): unknown {
  return html`${
    host.cue
      ? html`<div class="cue" part="cue">${host.text('attention')}</div>`
      : nothing
  }
    ${renderBodyErrors(host)}
    ${renderBodyFailure(host)}
  ${host.renderFeature('wizard', 'body')} ${host.renderFeature('media')}
  ${
    host.empty || host.invalid
      ? html`<div
          part="state"
          role=${host.invalid ? 'alert' : 'status'}
          data-state=${host.invalid ? 'invalid' : 'empty'}
        >
          <slot name=${host.invalid ? 'invalid' : 'empty'}
            >${
              host.invalid
                ? host.text('invalid')
                : host.emptyContent || host.text('empty')
            }</slot
          >
        </div>`
      : html`<slot></slot>`
  }
  ${host.renderFeature('actions', 'body-extras')}
  ${host.renderFeature('frame')}`;
}

/** Executes renderFooter for WarModal. @exception default-path */
export function renderFooter(host: ModalHost) {
  const filled =
    host.buttons.length ||
    host.steps.length ||
    host.discarding ||
    host.dontShowAgain ||
    host.dangerLevel === 'type' ||
    host.querySelector(':scope > [slot="footer"]') !== null;
  return html`<footer
    part="footer"
    data-layout=${host.footerLayout}
    ?hidden=${!filled}
  >
    ${host.renderFeature('guards')} ${host.renderFeature('wizard', 'footer')}
    <slot name="footer" @slotchange=${() => host.requestUpdate()}></slot>
    ${host.renderFeature('actions', 'buttons')}
  </footer>`;
}

/** Executes renderPanel for WarModal. */
export function renderPanel(host: ModalHost, full: boolean | undefined) {
  return html`<div class="panel">
    ${host.renderHeader()}
    ${
      host.querySelector(':scope > [slot="hero"]')
        ? html`<div class="hero" part="hero">
            <slot name="hero"></slot>
          </div>`
        : nothing
    }
    <div
      class="body"
      part="body"
      id="body"
      ?inert=${host.loading}
      @scroll=${(event: Event) => {
        const body = event.target as HTMLElement;
        body.toggleAttribute('data-scrolled', body.scrollTop > 0);
      }}
    >
      ${host.renderBody()}
    </div>
    ${host.renderFeature('countdown')} ${host.renderFooter()}
    ${host.renderFeature('windowControls', 'resize', full)}
    ${host.renderFeature('chrome', 'overlay')}
  </div>`;
}
