/** Radio buttons, segmented buttons and the list that can be searched. */
import { getDirection } from './value-direction.js';
import { html, type TemplateResult } from 'lit';
import { live } from 'lit/directives/live.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { getChoices } from './constraints.js';
import {
  getChoiceIndex,
  formatChoice,
  formatUnknown,
} from './choice-editors.js';
import { applyInput, applyText, type EditorProps } from './editor-render.js';
import { formatScalar } from './property-infer.js';

/** A group of radio buttons; `segmented` draws them side by side. */
function renderRadios(props: EditorProps, shape: string): TemplateResult {
  const { row, tab, locked, errorId, disabled } = props;
  const choices = getChoices(row.descriptor);
  const found = getChoiceIndex(props, choices);
  // One of them takes the focus; arrows move among the others.
  const entry = found < 0 ? choices.findIndex((c) => !c.disabled) : found;
  return html`<span
    class=${shape}
    role="radiogroup"
    dir=${ifDefined(row.descriptor.textDirection)}
    lang=${ifDefined(row.descriptor.valueLang)}
    aria-label=${row.label}
    aria-labelledby=${props.labelId}
    aria-describedby=${ifDefined(props.describedBy)}
    aria-invalid=${errorId ? 'true' : 'false'}
    aria-errormessage=${ifDefined(errorId)}
    aria-readonly=${locked ? 'true' : 'false'}
    >${choices.map(
      (choice, index) =>
        html`<label class="choice">
          <input
            part=${index === entry ? 'editor' : 'choice'}
            type="radio"
            name=${props.labelId}
            tabindex=${index === entry ? tab : -1}
            ?disabled=${disabled || choice.disabled}
            aria-disabled=${choice.disabled ? 'true' : 'false'}
            .checked=${live(index === found)}
            @click=${(e: Event) => locked && e.preventDefault()}
            @change=${() => {
              if (locked) return props.context.host.requestUpdate();
              applyInput(props, choice.value);
            }}
          />
          <span>${formatChoice(choice)}</span>
        </label>`,
    )}${
      found < 0
        ? html`<span class="summary">${formatUnknown(props)}</span>`
        : null
    }</span
  >`;
}

/** The options as radio buttons, one under another. */
export const renderRadio = (props: EditorProps) =>
  renderRadios(props, 'radios');

/** The options as buttons side by side. */
export const renderSegmented = (props: EditorProps) =>
  renderRadios(props, 'segmented');

/**
 * Free text with suggestions: `editorOptions.suggestions`, else `options`,
 * whose labels are shown and whose values are written.
 */
export function renderCombo(props: EditorProps): TemplateResult {
  const { row, tab, locked, errorId, draft } = props;
  const given = row.descriptor.editorOptions as
    { readonly suggestions?: readonly string[] } | undefined;
  const choices = given?.suggestions
    ? given.suggestions.map((value) => ({ value, label: value }))
    : getChoices(row.descriptor);
  const found = getChoiceIndex(props, choices);
  const id = `${props.labelId}-list`;
  const change = (e: Event) => {
    const typed = (e.target as HTMLInputElement).value;
    const chosen = choices.find(
      (c) => c.label === typed || String(c.value) === typed,
    );
    if (!chosen) return applyText(props, typed);
    if ('disabled' in chosen && chosen.disabled)
      return props.context.host.requestUpdate();
    applyInput(props, chosen.value);
  };
  const shown =
    found < 0
      ? row.mixed
        ? ''
        : formatScalar(row.value)
      : choices[found]!.label;
  return html`<input
      part="editor"
      type="text"
      list=${id}
      dir=${getDirection(row, 'auto')}
      lang=${ifDefined(row.descriptor.valueLang)}
      tabindex=${tab}
      aria-label=${row.label}
      aria-labelledby=${props.labelId}
      aria-describedby=${ifDefined(props.describedBy)}
      aria-invalid=${errorId ? 'true' : 'false'}
      aria-errormessage=${ifDefined(errorId)}
      ?readonly=${locked}
      .value=${live(draft ?? shown)}
      @change=${change}
    /><datalist id=${id}>
      ${choices.map((choice) => html`<option value=${choice.label}></option>`)}
    </datalist>`;
}
