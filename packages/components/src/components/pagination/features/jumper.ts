/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment */
import { html, nothing } from 'lit';

type Host = Record<string, any>;
export function render(host: Host) {
  const stepper = host.jumperVariant === 'stepper';
  const showButton =
    host.jumperButton === 'always' ||
    (host.jumperButton === 'when-dirty' && host.jumpValue !== '');
  const off = host.disabled || host.loading;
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
          @input=${(event: Event) => {
            const input = event.target as HTMLInputElement;
            if (host.jumperInputMode === 'numeric' && !stepper)
              input.value = input.value.replace(/\P{Nd}/gu, '');
            host.jumpValue = input.value;
            host.jumpError = '';
          }}
          @keydown=${(event: KeyboardEvent) => {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            if (host.jumperSubmitOn !== 'blur') host.jump();
          }}
          @blur=${() => {
            if (host.jumperSubmitOn !== 'enter') host.jump();
          }}
      /></label>
      ${
        showButton
          ? html`<button type="submit" ?disabled=${off}>
              ${host.text('paginationGo')}
            </button>`
          : nothing
      }
      ${
        host.jumpError && host.jumperErrorDisplay === 'inline'
          ? html`<span id="jump-error" part="error" role="alert"
              >${host.jumpError}</span
            >`
          : nothing
      }
    </form></slot
  >`;
}
