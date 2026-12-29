/** The built-in prompt of the guard: an alert dialog with three answers. */
import { html, render } from 'lit';
import type { WarPropertyGuardChoice } from './guard-types.js';
import type { GridContext } from './features/grid.js';

const answers = [
  ['save', 'propertyGridGuardSave'],
  ['discard', 'propertyGridGuardDiscard'],
  ['cancel', 'propertyGridGuardCancel'],
] as const;

/** Resolves with the button pressed; Escape and removal mean `cancel`. */
export function getDialogAnswer(
  context: GridContext,
  count: number,
): { answer: Promise<WarPropertyGuardChoice>; close: () => void } {
  const place = document.createElement('div');
  context.host.renderRoot.append(place);
  let close: () => void = () => undefined;
  const answer = new Promise<WarPropertyGuardChoice>((resolve) => {
    const end = (choice: WarPropertyGuardChoice): void => {
      place.querySelector('dialog')?.close();
      place.remove();
      resolve(choice);
    };
    close = () => end('cancel');
    render(
      html`<dialog
        part="guard"
        role="alertdialog"
        aria-labelledby="war-pg-guard"
        @cancel=${(event: Event) => {
          event.preventDefault();
          end('cancel');
        }}
        @keydown=${(event: Event) => event.stopPropagation()}
      >
        <p id="war-pg-guard">
          ${context.text('propertyGridGuardQuestion', { count })}
        </p>
        ${answers.map(
          ([choice, key]) =>
            html`<button
              type="button"
              part=${choice}
              @click=${() => end(choice)}
            >
              ${context.text(key)}
            </button>`,
        )}
      </dialog>`,
      place,
    );
    const dialog = place.querySelector('dialog')!;
    // Test environments without modal dialogs still show it.
    if (dialog.showModal) dialog.showModal();
    else dialog.open = true;
    dialog.querySelector<HTMLButtonElement>('[part="cancel"]')!.focus();
  });
  return { answer, close: () => close() };
}
