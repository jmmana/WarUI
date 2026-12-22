import { html, nothing } from 'lit';
import { live } from 'lit/directives/live.js';
import {
  getOperatorArity,
  type QueryField,
  type QueryOption,
  type QueryRule,
  type QueryScalar,
} from '@warlockcode/warui-core/query-builder/api';
import type { BuilderView } from './query-builder-view.js';

/** The options of a field as they stand: ready, on their way or failed. */
export interface OptionsState {
  readonly state: 'ready' | 'loading' | 'error';
  readonly options: readonly QueryOption[];
}

interface EditorContext {
  readonly view: BuilderView;
  readonly rule: QueryRule;
  readonly field: QueryField;
  readonly setValue: (value: QueryRule['value'], to?: QueryScalar) => void;
}

const getPair = (option: QueryOption) =>
  typeof option === 'object'
    ? option
    : { value: option, label: String(option) };

const handleCustomEvent = (event: Event) => event.stopPropagation();

/** The typed text as the value of the field; numbers are numbers in the JSON. */
function parseText(field: QueryField, text: string): QueryScalar | undefined {
  if (field.type !== 'number') return text === '' ? undefined : text;
  const number = Number(text);
  return text.trim() === '' || !Number.isFinite(number) ? undefined : number;
}

/** A native input. Numbers and dates report when committed, text as it is typed. */
function renderInput(
  context: EditorContext,
  value: unknown,
  label: string,
  set: (value: QueryScalar | undefined) => void,
) {
  const { field, view } = context;
  const type = field.type === 'list' ? 'text' : field.type;
  const report = (event: Event) =>
    set(parseText(field, (event.target as HTMLInputElement).value));
  return html`<input
    part="input"
    type=${type}
    inputmode=${type === 'number' ? 'decimal' : nothing}
    aria-label=${label}
    min=${field.min ?? nothing}
    max=${field.max ?? nothing}
    step=${field.step ?? (type === 'number' ? 'any' : nothing)}
    placeholder=${field.placeholder ?? nothing}
    ?disabled=${view.isDisabled}
    .value=${live(value === undefined || value === null ? '' : String(value as string))}
    @input=${type === 'text' ? report : nothing}
    @change=${type === 'text' ? nothing : report}
  />`;
}

/** A select of typed values; the DOM holds indexes so numbers stay numbers. */
function renderSelect(
  context: EditorContext,
  options: readonly QueryOption[],
  busy: boolean,
) {
  const { rule, view, setValue } = context;
  const pairs = options.map(getPair);
  if (
    rule.value !== undefined &&
    !pairs.some((pair) => pair.value === rule.value)
  )
    pairs.push({
      value: rule.value as QueryScalar,
      label: String(rule.value),
    });
  return html`<select
    part="input"
    aria-label=${view.text('queryBuilderValue')}
    aria-busy=${busy ? 'true' : nothing}
    ?disabled=${view.isDisabled}
    @change=${(event: Event) => {
      const at = (event.target as HTMLSelectElement).value;
      setValue(at === '' ? undefined : pairs[Number(at)]!.value);
    }}
  >
    <option value="" .selected=${live(rule.value === undefined)}>
      ${view.text(busy ? 'queryBuilderLoading' : 'queryBuilderChoose')}
    </option>
    ${pairs.map(
      (pair, index) =>
        html`<option
          value=${index}
          .selected=${live(pair.value === rule.value)}
        >
          ${pair.label}
        </option>`,
    )}
  </select>`;
}

/** "Is one of" for a list field: a check box for every option. */
function renderChecks(context: EditorContext, options: readonly QueryOption[]) {
  const { rule, view, setValue } = context;
  const chosen = (Array.isArray(rule.value) ? rule.value : []) as QueryScalar[];
  const toggle = (value: QueryScalar, on: boolean) => {
    const next = on
      ? [...chosen, value]
      : chosen.filter((item) => item !== value);
    setValue(next.length ? next : undefined);
  };
  return html`<div
    class="checks"
    role="group"
    aria-label=${view.text('queryBuilderValue')}
  >
    ${options
      .map(getPair)
      .map(
        (pair) =>
          html`<label
            ><input
              type="checkbox"
              ?disabled=${view.isDisabled}
              .checked=${live(chosen.includes(pair.value))}
              @change=${(event: Event) =>
                toggle(pair.value, (event.target as HTMLInputElement).checked)}
            />${pair.label}</label
          >`,
      )}
  </div>`;
}

/** "Is one of" for text and numbers: values separated by commas. */
function renderCommaList(context: EditorContext) {
  const { rule, field, view, setValue } = context;
  const value = Array.isArray(rule.value) ? rule.value.join(', ') : '';
  return html`<input
    part="input"
    type="text"
    aria-label=${view.text('queryBuilderValue')}
    placeholder=${view.text('queryBuilderListHint')}
    ?disabled=${view.isDisabled}
    .value=${live(value)}
    @change=${(event: Event) => {
      const items = (event.target as HTMLInputElement).value
        .split(',')
        .flatMap((item) => parseText(field, item.trim()) ?? []);
      setValue(items.length ? items : undefined);
    }}
  />`;
}

/** A list field's editor, with the loading and failure of its options. */
function renderListEditor(context: EditorContext, many: boolean) {
  const { view, field } = context;
  const { state, options } = view.options(field);
  if (state === 'error')
    return html`<span class="options-error" role="alert"
      >${view.text('queryBuilderOptionsError')}
      <button type="button" @click=${() => view.retryOptions(field)}>
        ${view.text('queryBuilderRetry')}
      </button></span
    >`;
  if (!many) return renderSelect(context, options, state === 'loading');
  return state === 'loading'
    ? html`<span role="status">${view.text('queryBuilderLoading')}</span>`
    : renderChecks(context, options);
}

/** The value editor of one rule: custom, or the native one for type and operator. */
export function renderEditor(context: EditorContext) {
  const { view, rule, field, setValue } = context;
  const arity = getOperatorArity(view.element, rule.op);
  if (arity === 'none') return nothing;
  const label = view.text('queryBuilderValue');
  if (field.editor) {
    const disabled = view.isDisabled;
    const custom = { rule, field, arity, disabled, label, setValue };
    // A WarUI element inside must not look like a change of the whole query.
    return html`<div
      class="custom"
      @war-change=${handleCustomEvent}
      @war-before-change=${handleCustomEvent}
    >
      ${field.editor(custom)}
    </div>`;
  }
  if (field.type === 'boolean')
    return renderSelect(
      context,
      [
        { value: true, label: view.text('queryBuilderYes') },
        { value: false, label: view.text('queryBuilderNo') },
      ],
      false,
    );
  if (arity === 'two')
    return html`${renderInput(context, rule.value, view.text('queryBuilderFrom'), (from) => setValue(from, rule.to))}
      <span aria-hidden="true">${view.text('queryBuilderAndValue')}</span>
      ${renderInput(context, rule.to, view.text('queryBuilderTo'), (to) => setValue(rule.value, to))}`;
  if (field.type === 'list') return renderListEditor(context, arity === 'many');
  if (arity === 'many') return renderCommaList(context);
  return renderInput(context, rule.value, label, (value) => setValue(value));
}
