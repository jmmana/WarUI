/** The field that replaces the name of a step while it is edited. */
import { updateStep } from '@warlockcode/warui-core/workflow-designer/model';
import type { WorkflowStep } from '@warlockcode/warui-core/workflow-designer/types';
import { html, nothing } from 'lit';
import { ref } from 'lit/directives/ref.js';
import { getStepName, type Translate } from './texts.js';
import type { EditingController } from './editing-controller.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

type Field = HTMLInputElement | HTMLTextAreaElement;

/** Closes the editor; `text` is committed when it differs from the label. */
export async function closeLabelEdit(
  host: WarWorkflowDesigner,
  editing: EditingController | undefined,
  text: string | null,
  isFocusReturned = true,
): Promise<void> {
  const id = host.ui.editing;
  if (id === null) return;
  host.ui.editing = null;
  const step = host.flow.steps.find((item) => item.id === id);
  if (!step || !editing) return;
  const previous = getStepName(step, host.types, host.getText);
  const next = text?.trim() ?? previous;
  if (next === previous) host.notify('label-edit-cancel', { id });
  else {
    const value = updateStep(host.flow, id, { label: next || undefined });
    if (editing.change(value, 'rename'))
      host.notify('label-edit-commit', { id, label: next, previous });
  }
  if (isFocusReturned) await host.focusStep(id);
}

/** Keeps pasted lines on one line in a single-line field. */
function handlePaste(event: ClipboardEvent): void {
  const text = event.clipboardData?.getData('text/plain');
  if (!text || !/[\r\n]/.test(text)) return;
  event.preventDefault();
  const field = event.target as HTMLInputElement;
  const room =
    field.maxLength < 0
      ? Infinity
      : field.maxLength -
        field.value.length +
        (field.selectionEnd! - field.selectionStart!);
  field.setRangeText(
    text.replace(/[\r\n]+/g, ' ').slice(0, Math.max(0, room)),
    field.selectionStart!,
    field.selectionEnd!,
    'end',
  );
  field.dispatchEvent(new Event('input', { bubbles: true }));
}

function handleInput(event: Event): void {
  const field = event.target as Field;
  const left = field.parentElement?.querySelector('.label-left');
  if (left && field.maxLength >= 0)
    left.textContent = String(field.maxLength - field.value.length);
}

/** Selects the text the first time the field is in the page. */
function createSelector() {
  let isDone = false;
  return ref((element) => {
    if (!element || isDone) return;
    isDone = true;
    void Promise.resolve().then(() => {
      (element as Field).focus();
      (element as Field).select();
    });
  });
}

const selectors = new WeakMap<
  WarWorkflowDesigner,
  { id: string; directive: ReturnType<typeof createSelector> }
>();

function getSelector(host: WarWorkflowDesigner, id: string) {
  let entry = selectors.get(host);
  if (entry?.id !== id) {
    entry = { id, directive: createSelector() };
    selectors.set(host, entry);
  }
  return entry.directive;
}

/** Enter commits, Escape discards; no key reaches the canvas. */
function handleKey(
  event: KeyboardEvent,
  isMultiline: boolean,
  finish: (text: string | null) => void,
): void {
  event.stopPropagation();
  const isCommit =
    event.key === 'Enter' &&
    !event.isComposing &&
    (!isMultiline || event.ctrlKey || event.metaKey);
  if (!isCommit && event.key !== 'Escape') return;
  event.preventDefault();
  finish(isCommit ? (event.target as Field).value : null);
}

function renderField(
  host: WarWorkflowDesigner,
  id: string,
  name: string,
  label: string,
) {
  const { multiline, maxLength } = host.options.labelEditing ?? {};
  const limit = maxLength ?? nothing;
  return multiline
    ? html`<textarea
        class="label-field"
        aria-label=${label}
        maxlength=${limit}
        rows="2"
        .value=${name}
        ${getSelector(host, id)}
      ></textarea>`
    : html`<input
        class="label-field"
        aria-label=${label}
        maxlength=${limit}
        .value=${name}
        @paste=${handlePaste}
        ${getSelector(host, id)}
      />`;
}

/** Renders the field, and its count of characters left. */
export function renderLabelEditor(
  host: WarWorkflowDesigner,
  editing: EditingController | undefined,
  step: WorkflowStep,
  t: Translate,
) {
  const { multiline, maxLength, commitOnBlur } =
    host.options.labelEditing ?? {};
  const name = getStepName(step, host.types, t);
  const finish = (text: string | null, isFocusReturned?: boolean) =>
    void closeLabelEdit(host, editing, text, isFocusReturned);
  const onBlur = (event: FocusEvent) => {
    if (host.ui.editing !== step.id) return;
    const text = (event.target as Field).value;
    finish(commitOnBlur === false ? null : text, false);
  };
  const stop = (event: Event) => event.stopPropagation();
  return html`<span
    class="label-editor"
    @keydown=${(event: KeyboardEvent) => handleKey(event, Boolean(multiline), finish)}
    @input=${handleInput}
    @focusout=${onBlur}
    @click=${stop}
    @dblclick=${stop}
    @pointerdown=${stop}
  >
    ${renderField(host, step.id, name, t('workflowEditLabel', { name }))}
    ${
      maxLength === undefined
        ? nothing
        : html`<span class="label-left" aria-live="polite"
            >${maxLength - name.length}</span
          >`
    }
  </span>`;
}
