/** Close button, description texts and hover dismissal; loaded when one of their properties is set. */
import { html, nothing } from 'lit';
import type { BackdropHost } from '../backdrop-host.js';
import { getBackdropInternals } from '../backdrop-internals.js';
import { getT } from '../backdrop-locale.js';
import { MAX_DELAY, parseMs } from '../backdrop-values.js';
import { closeValue } from '../backdrop-visibility.js';

/** Renders the close button and its hint tooltip. */
export function renderCloseButton(host: BackdropHost, corner: string | undefined) {
  if (!corner) return nothing;
  return html`<button
        part="close"
        type="button"
        class=${'close ' + corner}
        aria-label=${host.closeLabel || getT(host, 'backdropClose')}
        aria-describedby=${host.closeHint ? 'hint' : nothing}
        @mouseenter=${() => (host.hintOpen = true)}
        @mouseleave=${() => (host.hintOpen = false)}
        @focus=${() => (host.hintOpen = true)}
        @blur=${() => (host.hintOpen = false)}
        @click=${() => void closeValue(host, 'close-button')}
      >
        &times;
      </button>
      ${
        host.closeHint
          ? html`<span
              id="hint"
              part="hint"
              role="tooltip"
              class=${'hint ' + corner}
              ?hidden=${!host.hintOpen}
              >${host.closeHint}</span
            >`
          : nothing
      }`;
}

/** Renders the description and alternative text spans. */
export function renderTexts(host: BackdropHost) {
  return html`${
    host.description
      ? html`<span id="desc" class="sr">${host.description}</span>`
      : nothing
  }
      ${
        host.textAlt
          ? html`<span
              part="text-alt"
              class=${host.textAlt === 'sr' ? 'sr' : ''}
              >${host.describe()}</span
            >`
          : nothing
      }`;
}

/** Closes the backdrop `hover-dismiss` ms after the pointer leaves the content. */
export function handleContentDismiss(host: BackdropHost, event: PointerEvent): void {
  const internals = getBackdropInternals(host);
  if (
    event.relatedTarget instanceof Node &&
    host.contains(event.relatedTarget)
  )
    return;
  const ms = parseMs(host.hoverDismiss, 0, MAX_DELAY);
  if (ms === 0) return;
  clearTimeout(internals.hoverTimer);
  internals.hoverTimer = setTimeout(() => void closeValue(host, 'hover'), ms);
}
