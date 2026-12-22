/** Plain stand-ins for the items, picker and footer whose chunk failed to load. */
import { html } from 'lit';
import { handleItemChoice, closeWithAnswer, handleFooterAction } from './popover-choices.js';
import type { PopoverHost } from './popover-host.js';

/** One plain button of a stand-in. */
function renderPlainButton(
  label: string,
  press: () => void,
  disabled = false,
) {
  return html`<button type="button" ?disabled=${disabled} @click=${press}>
    ${label}
  </button>`;
}

/** The items as plain buttons. */
export function renderPlainItems(host: PopoverHost) {
  return html`<div part="content">
    ${host.items!.map((item) =>
      renderPlainButton(
        item.label,
        () => handleItemChoice(host, item),
        item.disabled,
      ),
    )}
  </div>`;
}

/** The picker as a native input. */
export function renderPlainPicker(host: PopoverHost) {
  return html`<input
    part="picker"
    type=${host.picker}
    aria-label=${host.text('popoverValue')}
    .value=${host.value}
    @change=${(event: Event) => {
      event.stopPropagation();
      host.value = (event.target as HTMLInputElement).value;
      host.fire('change', { value: host.value });
    }}
  />`;
}

/** The action, confirm and tour buttons without their styling. */
export function renderPlainFooter(host: PopoverHost) {
  const { steps, stepIndex: at } = host;
  return [
    ...(host.actions ?? []).map((action) =>
      renderPlainButton(action.label, () => handleFooterAction(host, action)),
    ),
    ...(host.variant === 'confirm' ? (['cancel', 'confirm'] as const) : []).map(
      (answer) =>
        renderPlainButton(
          host.text(answer === 'confirm' ? 'popoverConfirm' : 'popoverCancel'),
          () => closeWithAnswer(host, answer),
        ),
    ),
    ...(steps
      ? [
          renderPlainButton(
            host.text('popoverBack'),
            () => host.goTo(at - 1),
            at === 0,
          ),
          at < steps.length - 1
            ? renderPlainButton(host.text('popoverNext'), () => host.goTo(at + 1))
            : renderPlainButton(host.text('popoverDone'), () =>
                void host.hide('action'),
              ),
        ]
      : []),
  ];
}
