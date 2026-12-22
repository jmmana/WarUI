/** The fields that the property schema of a step type describes. */
import { html, nothing } from 'lit';
import { live } from 'lit/directives/live.js';
import {
  checkField,
  isFieldShown,
} from '@warlockcode/warui-core/workflow-designer/validate';
import type {
  WorkflowField,
  WorkflowStep,
} from '@warlockcode/warui-core/workflow-designer/types';
import type { Translate } from './texts.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

interface Row {
  readonly key: string;
  readonly field: WorkflowField;
  readonly value: unknown;
  readonly properties: Readonly<Record<string, unknown>>;
  readonly locked: boolean;
  readonly isInvalid: boolean;
  readonly commit: (value: unknown) => void;
}

const getTarget = (event: Event) => event.target as HTMLInputElement;

function renderSelect(
  { field, value, locked, isInvalid, commit }: Row,
  t: Translate,
) {
  const options = (field.options ?? []).map((option) =>
    typeof option === 'object'
      ? option
      : { value: option, label: String(option) },
  );
  const choose = (event: Event) =>
    commit(
      options[
        getTarget(event).value === '' ? -1 : Number(getTarget(event).value)
      ]?.value,
    );
  return html`<select
    aria-invalid=${isInvalid}
    ?disabled=${locked}
    @change=${choose}
  >
    <option value="" .selected=${live(value === undefined)}>
      ${t('workflowNone')}
    </option>
    ${options.map((option, index) => html`<option value=${index} .selected=${live(option.value === value)}>${option.label}</option>`)}
  </select>`;
}

function renderControl(row: Row, t: Translate) {
  const { field, value, locked, isInvalid, commit } = row;
  const type = field.type ?? 'text';
  const text =
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
      ? String(value)
      : '';
  if (type === 'select') return renderSelect(row, t);
  if (type === 'boolean')
    return html`<input
      type="checkbox"
      aria-invalid=${isInvalid}
      .checked=${live(Boolean(value))}
      ?disabled=${locked}
      @change=${(event: Event) => commit(getTarget(event).checked)}
    />`;
  if (type === 'multiline')
    return html`<textarea
      rows="3"
      aria-invalid=${isInvalid}
      .value=${live(text)}
      ?readonly=${locked}
      ?required=${field.required}
      @change=${(event: Event) => commit(getTarget(event).value)}
    ></textarea>`;
  return html`<input
    type=${type}
    aria-invalid=${isInvalid}
    .value=${live(text)}
    ?readonly=${locked}
    ?required=${field.required}
    min=${field.min ?? nothing}
    max=${field.max ?? nothing}
    @change=${(event: Event) => commit(type === 'number' && getTarget(event).value !== '' ? Number(getTarget(event).value) : getTarget(event).value)}
  />`;
}

function renderField(row: Row, t: Translate) {
  const { key, field, value } = row;
  const failure = row.isInvalid && checkField(field, value, row.properties);
  const message =
    typeof failure === 'string' ? failure : t('workflowInvalidField');
  return html`<label class=${`field ${field.type ?? 'text'}`} data-field=${key}>
    <span
      >${field.label ?? key}${field.required ? html`<span aria-hidden="true"> *</span>` : nothing}</span
    >
    ${renderControl(row, t)}
    ${field.description ? html`<small>${field.description}</small>` : nothing}
    ${row.isInvalid ? html`<small class="error">${message}</small>` : nothing}
  </label>`;
}

/** Renders one field for each property shown for the step. */
export function renderFields(
  host: WarWorkflowDesigner,
  step: WorkflowStep,
  t: Translate,
) {
  const properties = step.properties ?? {};
  return Object.entries(host.types.get(step.type)?.properties ?? {})
    .filter(([, field]) => isFieldShown(field, properties))
    .sort(([, a], [, b]) => (a.order ?? Infinity) - (b.order ?? Infinity))
    .map(([key, field]) => {
      const value = properties[key];
      return renderField(
        {
          key,
          field,
          value,
          properties,
          locked: host.isLocked || Boolean(field.readOnly),
          isInvalid: checkField(field, value, properties) !== false,
          commit: (next) => void host.setProperty(step.id, key, next),
        },
        t,
      );
    });
}
