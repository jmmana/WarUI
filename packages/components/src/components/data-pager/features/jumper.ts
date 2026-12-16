/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return */
import { html } from 'lit';

type Host = Record<string, any>;
export function render(host: Host, state: any) {
  const max = (state.pageCount ?? 1) - 1 + state.pageBase;
  return html`<span part="jumper" class="group"
    ><label
      >${host.text('pagerJumpLabel')}
      <input
        type="number"
        part="jump-input"
        min=${state.pageBase}
        max=${max}
        aria-invalid=${host.jumpInvalid ? 'true' : 'false'}
        @keydown=${(e: KeyboardEvent) => {
          if (e.key === 'Enter') host.jump(e.target);
        }}
      /> </label
    ><button
      type="button"
      part="jump-go"
      @click=${(e: Event) =>
        host.jump(
          (e.target as HTMLElement)
            .closest('[part~="jumper"]')!
            .querySelector('input')!,
        )}
    >
      ${host.text('pagerJumpGo')}
    </button>
    ${
      host.jumpInvalid
        ? html`<span part="jump-error" role="alert"
            >${host.text('pagerJumpInvalid', {
              min: state.pageBase,
              max,
            })}</span
          >`
        : ''
    }</span
  >`;
}
