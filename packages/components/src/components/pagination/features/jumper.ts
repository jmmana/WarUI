/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-call */
import { html, nothing } from 'lit';

type Host = Record<string, any>;

/** Keeps the typed page number (digits only in numeric mode) and clears the previous error. */
function handleJumpInput(host: Host, event: Event, stepper: boolean): void {
  const input = event.target as HTMLInputElement;
  if (host.jumperInputMode === 'numeric' && !stepper)
    input.value = input.value.replace(/\P{Nd}/gu, '');
  host.jumpValue = input.value;
  host.jumpError = '';
}

/** Renders the Go button according to the jumperButton mode. */
function renderJumpButton(host: Host, off: boolean) {
  const show =
    host.jumperButton === 'always' ||
    (host.jumperButton === 'when-dirty' && host.jumpValue !== '');
  return show
    ? html`<button type="submit" ?disabled=${off}>${host.text('paginationGo')}</button>`
    : nothing;
}

/** Renders the inline error message when the error display is inline. */
function renderJumpError(host: Host) {
  return host.jumpError && host.jumperErrorDisplay === 'inline'
    ? html`<span id="jump-error" part="error" role="alert">${host.jumpError}</span>`
    : nothing;
}

/** Renders the quick-jump page input form. */
export function render(host: Host) {
  const stepper = host.jumperVariant === 'stepper';
  const off = Boolean(host.disabled || host.loading);
  return html`<slot name="jumper"
    ><form
      part="jumper"
      novalidate
      @submit=${(event: Event) => {
        event.preventDefault();
        if (host.jumperSubmitOn !== 'blur') host.jump();
      }}
    >
      <label
        ><span>${host.jumperLabel ?? host.text('paginationJump')}</span
        ><input
          type=${stepper ? 'number' : 'text'}
          min="1"
          max=${host.unknownTotal ? nothing : host.pageCount}
          inputmode="numeric"
          .value=${host.jumpValue}
          ?disabled=${off}
          aria-invalid=${host.jumpError ? 'true' : 'false'}
          aria-describedby=${host.jumpError ? 'jump-error' : nothing}
          title=${
            host.jumperErrorDisplay === 'tooltip' && host.jumpError
              ? host.jumpError
              : nothing
          }
          @input=${(event: Event) => handleJumpInput(host, event, stepper)}
          @keydown=${(event: KeyboardEvent) => {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            if (host.jumperSubmitOn !== 'blur') host.jump();
          }}
          @blur=${() => {
            if (host.jumperSubmitOn !== 'enter') host.jump();
          }}
      /></label>
      ${renderJumpButton(host, off)}
      ${renderJumpError(host)}
    </form></slot
  >`;
}
