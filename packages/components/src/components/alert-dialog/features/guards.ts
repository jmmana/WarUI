/**
 * AlertDialog confirmation guards: type-to-confirm, prompt/PIN input,
 * acknowledgement checkbox, checklist selection and remember choice.
 * Roadmap IDs: ALERT-A04-F01, ALERT-A04-F02, ALERT-A04-F03, ALERT-A04-F04,
 * ALERT-A04-F05, ALERT-A04-F06, ALERT-A04-F07, ALERT-A09-F09.
 */
import { css, html, nothing } from 'lit';
import {
  warAlertDialogCount,
  type WarAlertDialogLabels,
} from '../alert-dialog-i18n.js';
import type { WarAlertDialog } from '../war-alert-dialog.js';
import type { AlertDialogInternals } from './internals.js';

const internal = (host: WarAlertDialog) =>
  host as unknown as AlertDialogInternals;

export const styles = css`
  .entry,
  .check,
  fieldset {
    margin: 0 0 var(--_gap);
  }
  fieldset {
    padding: 0.5rem;
    border: 1px solid var(--war-color-border);
  }
  .entry {
    display: grid;
    gap: 0.25rem;
  }
  .check {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-block-size: 2.75rem;
  }
  .field {
    box-sizing: border-box;
    inline-size: 100%;
    min-block-size: 2.75rem;
    padding-inline: 0.5rem;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    font: inherit;
  }
`;

/** Renders the checklist fieldset. */
function renderChecklist(host: WarAlertDialog, text: WarAlertDialogLabels) {
  const self = internal(host);
  if (!host.checklist.length) return nothing;
  return html`<fieldset class="checklist">
    <legend>
      ${warAlertDialogCount(
        self.language,
        self.getResult('api').selected.length,
        text.item,
        text.items,
      )}
    </legend>
    ${host.checklist.map(
      (entry) =>
        html`<label class="check"
          ><input
            type="checkbox"
            .checked=${!self.excluded.has(entry)}
            @change=${(event: Event) => {
              if ((event.target as HTMLInputElement).checked)
                self.excluded.delete(entry);
              else self.excluded.add(entry);
              self.requestUpdate();
            }}
          /><bdi>${entry}</bdi></label
        >`,
    )}
  </fieldset>`;
}

/** Renders the type-to-confirm entry. */
function renderTypeToConfirm(host: WarAlertDialog, text: WarAlertDialogLabels) {
  const self = internal(host);
  if (!host.confirmText) return nothing;
  const [typeBefore, typeAfter] = text.type.split('{text}');
  return html`<label class="entry"
    ><span
      >${typeBefore}<bdi><strong>${host.confirmText}</strong></bdi
      >${typeAfter}</span
    ><input
      class="field"
      data-guard="text"
      autocomplete="off"
      spellcheck="false"
      .value=${self.typed}
      @paste=${(event: Event) => {
        if (host.preventPaste) event.preventDefault();
      }}
      @drop=${(event: Event) => {
        if (host.preventPaste) event.preventDefault();
      }}
      @input=${(event: Event) => {
        self.typed = (event.target as HTMLInputElement).value;
        self.requestUpdate();
      }}
  /></label>`;
}

/** Renders the prompt or PIN entry. */
function renderPromptEntry(host: WarAlertDialog) {
  if (!host.promptLabel) return nothing;
  return html`<label class="entry"
    ><span>${host.promptLabel}</span
    ><input
      class="field"
      data-guard="prompt"
      type=${host.promptType === 'text' ? 'text' : 'password'}
      inputmode=${host.promptType === 'pin' ? 'numeric' : 'text'}
      autocomplete=${
        host.promptType === 'password'
          ? 'current-password'
          : host.promptType === 'pin'
            ? 'one-time-code'
            : 'off'
      }
      .value=${host.value}
      @input=${(event: Event) => {
        const input = event.target as HTMLInputElement;
        if (host.promptType === 'pin')
          input.value = input.value.replace(/\D/g, '');
        host.value = input.value;
      }}
  /></label>`;
}

/** Renders the acknowledgement and remember-choice checkboxes. */
function renderChecks(host: WarAlertDialog) {
  const self = internal(host);
  return html`${
    host.requireCheckbox
      ? html`<label class="check"
          ><input
            type="checkbox"
            data-guard="ack"
            .checked=${self.isTicked}
            @change=${(event: Event) => {
              self.isTicked = (event.target as HTMLInputElement).checked;
              self.requestUpdate();
            }}
          />${host.requireCheckbox}</label
        >`
      : nothing
  }
    ${
      host.rememberLabel
        ? html`<label class="check"
            ><input
              type="checkbox"
              data-guard="remember"
              .checked=${self.isRemember}
              @change=${(event: Event) => {
                self.isRemember = (event.target as HTMLInputElement).checked;
              }}
            />${host.rememberLabel}</label
          >`
        : nothing
    }`;
}

/** Renders the value. */
export function render(host: WarAlertDialog, text: WarAlertDialogLabels) {
  return html`
    ${renderChecklist(host, text)} ${renderTypeToConfirm(host, text)}
    ${renderPromptEntry(host)} ${renderChecks(host)}
  `;
}
