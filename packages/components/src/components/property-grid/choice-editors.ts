/** The list of allowed values: a drop-down here, radios and a search later. */
import { html, type TemplateResult } from 'lit';
import { live } from 'lit/directives/live.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { getChoices, type Choice } from './constraints.js';
import { formatScalar } from './property-infer.js';
import { applyInput, type EditorProps } from './editor-render.js';

/** The text of an option, after its icon. */
export const formatChoice = ({ icon, label }: Choice): string =>
  icon ? `${icon} ${label}` : label;

/** Where the value of a row is among its options; -1 when it is not one. */
export const getChoiceIndex = (
  { row }: EditorProps,
  choices: readonly Choice[],
): number =>
  row.mixed
    ? -1
    : choices.findIndex((choice) => Object.is(choice.value, row.value));

/** What stands for a value that no option offers. */
export function formatUnknown({ context, row }: EditorProps): string {
  if (row.mixed)
    return context.host.mixedValueDisplay ?? context.text('propertyGridMixed');
  const value = formatScalar(row.value);
  return value === '' ? '—' : context.text('propertyGridUnknown', { value });
}

/** The options as a drop-down list. */
export function renderSelect(props: EditorProps): TemplateResult {
  const { row, tab, locked, errorId } = props;
  const choices = getChoices(row.descriptor);
  const found = getChoiceIndex(props, choices);
  return html`<select
    part="editor"
    dir=${ifDefined(row.descriptor.textDirection)}
    lang=${ifDefined(row.descriptor.valueLang)}
    tabindex=${tab}
    aria-label=${row.label}
    aria-labelledby=${props.labelId}
    aria-invalid=${errorId ? 'true' : 'false'}
    aria-errormessage=${ifDefined(errorId)}
    aria-describedby=${ifDefined(props.describedBy)}
    aria-readonly=${props.locked ? 'true' : 'false'}
    ?disabled=${props.disabled}
    @change=${(e: Event) => {
      // A read-only list can be read, not changed: draw the value again.
      if (locked) return props.context.host.requestUpdate();
      const at = Number((e.target as HTMLSelectElement).value);
      if (choices[at]) applyInput(props, choices[at].value);
    }}
  >
    ${
      found < 0
        ? html`<option value="" disabled .selected=${live(true)}>
            ${formatUnknown(props)}
          </option>`
        : null
    }
    ${choices.map(
      (choice, index) =>
        html`<option
          value=${index}
          ?disabled=${choice.disabled}
          .selected=${live(index === found)}
        >
          ${formatChoice(choice)}
        </option>`,
    )}
  </select>`;
}
