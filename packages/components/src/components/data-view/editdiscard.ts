/** The question before a changed popup or panel is cancelled, when `confirmDiscard` asks for it. */
import { html, type TemplateResult } from 'lit';
import type { WarDataViewEditing } from './edit.js';

declare module './edit.js' {
  interface WarDataViewEditing {
    /** Ask before Escape, the shade or Cancel drop changes of a popup or form. Default false. */
    confirmDiscard?: boolean;
  }
}

interface AskingForm {
  asking?: boolean;
}

interface AskingHost {
  requestUpdate(): void;
  readonly updateComplete: Promise<unknown>;
  readonly shadowRoot: ShadowRoot | null;
}

/** Cancels, or asks first when there is something to lose. */
export function handleFormCancel(
  host: AskingHost,
  options: WarDataViewEditing,
  form: AskingForm,
  isDirty: boolean,
  close: () => void,
): void {
  if (!options.confirmDiscard || !isDirty) return close();
  form.asking = true;
  host.requestUpdate();
  void host.updateComplete.then(() => host.shadowRoot?.querySelector<HTMLElement>('[data-keep]')?.focus());
}

/** Takes the question away and goes back to the fields. */
export function handleKeepEditing(host: AskingHost, form: AskingForm): void {
  form.asking = false;
  host.requestUpdate();
  void host.updateComplete.then(() =>
    host.shadowRoot?.querySelector<HTMLElement>('[part="edit-form"] input:not([readonly])')?.focus(),
  );
}

/** The question, announced as it appears. */
export function renderDiscard(discard: () => void, keep: () => void): TemplateResult {
  return html`<div part="editor-discard" role="alert">
    Discard the changes?
    <button type="button" data-discard @click=${discard}>Discard</button>
    <button type="button" data-keep @click=${keep}>Keep editing</button>
  </div>`;
}
