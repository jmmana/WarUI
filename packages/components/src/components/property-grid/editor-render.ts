/** The editors every grid needs: text, number, boolean and list of options. */
import { html, nothing, type TemplateResult } from 'lit';
import { live } from 'lit/directives/live.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import type { PropertyRow } from './property-rows.js';
import { getState } from './grid-state.js';
import { applyValue } from './property-commit.js';
import { renderSelect } from './choice-editors.js';
import { formatScalar } from './property-infer.js';
import { loadOptional, type GridContext } from './features/grid.js';
import { getPreviousId } from './row-diff.js';
import { renderConverted } from './converted-editor.js';
import { isLocalized, renderLocalized } from './localized-editors.js';
import { isPicked, renderPicker } from './date-picker-editor.js';
import { renderSummary } from './summary-editor.js';
import { getDirection } from './value-direction.js';
import { getEditorChoice } from './editor-choice.js';
import {
  getDescriptionId,
  isDescribed,
  getErrorId,
  getLabelId,
  getReasonId,
} from './row-ids.js';
export { getErrorId };
import type * as Editors from './features/editors.js';

/** What every editor shares. */
export interface EditorProps {
  readonly context: GridContext;
  readonly row: PropertyRow;
  readonly tab: number;
  readonly locked: boolean;
  /** Disabled, which also takes it out of use for reading. */
  readonly disabled: boolean;
  /** Id of the error message, when there is one. */
  readonly errorId: string | undefined;
  /** Ids of what explains the editor: the error and the read-only reason. */
  readonly describedBy: string | undefined;
  /** Id of the name of the row. */
  readonly labelId: string;
  /** The text to show: the rejected one, else the value's. */
  readonly draft: string | undefined;
}

/** A value as the text of an input; mixed values show nothing. */
export const getText = (row: PropertyRow): string =>
  row.mixed ? '' : formatScalar(row.value);

/** Writes what the user entered into the row of an editor. */
export const applyInput = (
  { context, row }: EditorProps,
  value: unknown,
  typed?: string,
): boolean => applyValue(context, row.path, value, 'user', typed) !== false;

/** The native input that an event came from. */
export const getInput = (event: Event) => event.target as HTMLInputElement;

/** The 'mixed values' hint of an editor, if any. */
export const getPlaceholder = ({ context, row }: EditorProps) =>
  row.mixed
    ? (context.host.mixedValueDisplay ?? context.text('propertyGridMixed'))
    : undefined;

/** Typed text as the type of the row: a number stays a number. */
export function applyText(props: EditorProps, typed: string): void {
  const value =
    props.row.type !== 'number'
      ? typed
      : typed.trim() === ''
        ? null
        : Number(typed);
  applyInput(props, value, typed);
}

function renderText(props: EditorProps): TemplateResult {
  const { row, tab, locked, errorId, draft } = props;
  return html`<input
    part="editor"
    type=${row.descriptor.editor === 'password' ? 'password' : 'text'}
    autocomplete="off"
    dir=${getDirection(row, 'auto')}
    lang=${ifDefined(row.descriptor.valueLang)}
    inputmode=${ifDefined(row.descriptor.inputMode)}
    tabindex=${tab}
    aria-label=${row.label}
    aria-labelledby=${props.labelId}
    aria-invalid=${errorId ? 'true' : 'false'}
    aria-errormessage=${ifDefined(errorId)}
    aria-describedby=${ifDefined(props.describedBy)}
    aria-required=${row.descriptor.required ? 'true' : 'false'}
    ?readonly=${locked}
    placeholder=${ifDefined(getPlaceholder(props))}
    .value=${live(draft ?? getText(row))}
    @change=${(e: Event) => applyText(props, getInput(e).value)}
  />`;
}

/** Empty writes null; text the browser cannot read is reported. */
function applyNumber(props: EditorProps, input: HTMLInputElement): void {
  const empty = props.row.value === undefined ? undefined : null;
  const value = input.validity?.badInput
    ? Number.NaN
    : input.value === ''
      ? empty
      : Number(input.value);
  applyInput(props, value, input.value);
}

function renderNumber(props: EditorProps): TemplateResult {
  const { row, tab, locked, errorId, draft } = props;
  const { min, max, step } = row.descriptor;
  return html`<input
    part="editor"
    type="number"
    dir=${ifDefined(row.descriptor.textDirection)}
    tabindex=${tab}
    aria-label=${row.label}
    aria-labelledby=${props.labelId}
    aria-invalid=${errorId ? 'true' : 'false'}
    aria-errormessage=${ifDefined(errorId)}
    aria-describedby=${ifDefined(props.describedBy)}
    ?readonly=${locked}
    min=${ifDefined(min)}
    max=${ifDefined(max)}
    step=${step ?? 'any'}
    placeholder=${ifDefined(getPlaceholder(props))}
    .value=${live(draft ?? getText(row))}
    @change=${(e: Event) => applyNumber(props, getInput(e))}
  />`;
}

function renderBoolean(props: EditorProps): TemplateResult {
  const { row, tab, locked, context } = props;
  return html`<input
      part="editor"
      type="checkbox"
      tabindex=${tab}
      aria-label=${row.label}
      aria-labelledby=${props.labelId}
      aria-describedby=${ifDefined(props.describedBy)}
      aria-checked=${row.mixed ? 'mixed' : String(row.value === true)}
      aria-readonly=${locked ? 'true' : 'false'}
      ?disabled=${props.disabled}
      @click=${(e: Event) => locked && e.preventDefault()}
      .checked=${live(!row.mixed && row.value === true)}
      .indeterminate=${live(row.mixed)}
      @change=${(e: Event) => applyInput(props, getInput(e).checked)}
    />${
      row.mixed
        ? html`<span class="summary"
            >${context.text('propertyGridMixed')}</span
          >`
        : nothing
    }`;
}

const basic: Record<string, (props: EditorProps) => TemplateResult> = {
  text: renderText,
  password: renderText,
  number: renderNumber,
  spinner: renderNumber,
  checkbox: renderBoolean,
  select: renderSelect,
  object: renderSummary,
  array: renderSummary,
  map: renderSummary,
  set: renderSummary,
  opaque: renderSummary,
  readonly: renderSummary,
};

/** Text being typed in a row: a re-render must not take it away. */
function getTyped(host: GridContext['host'], id: string): string | undefined {
  const input = getState(host).typing as HTMLInputElement | undefined;
  const row = input?.closest<HTMLElement>('[data-row]');
  return row?.dataset.row === id ? input!.value : undefined;
}

function createProps(
  context: GridContext,
  row: PropertyRow,
  tab: number,
): EditorProps {
  const { host } = context;
  const locked = row.readOnly || host.readOnly || context.isDisabled;
  const errorId = row.message ? getErrorId(row) : undefined;
  const reason = row.readOnly && row.descriptor.readOnlyReason;
  const reasonId = reason ? getReasonId(row) : undefined;
  const aboutId = isDescribed(host, row) ? getDescriptionId(row) : undefined;
  // A row that was locked meanwhile drops what was being typed.
  const draft = locked
    ? undefined
    : (getState(host).drafts.get(row.id)?.text ?? getTyped(host, row.id));
  return {
    context,
    row,
    tab,
    locked,
    disabled: context.isDisabled,
    errorId,
    describedBy:
      [errorId, reasonId, aboutId, getPreviousId(context, row)]
        .filter(Boolean)
        .join(' ') || undefined,
    labelId: getLabelId(row),
    draft,
  };
}

/** The editor of a row; the less common ones arrive on their own. */
export function renderEditor(
  context: GridContext,
  row: PropertyRow,
  tab: number,
): unknown {
  const props = createProps(context, row, tab);
  const { name, custom } = getEditorChoice(context, row);
  const provided = !custom && row.descriptor.optionsProvider;
  const own = context.host.valueRenderer?.(
    row.value,
    row.path.join('.'),
    context.locale,
  );
  if (own !== undefined)
    return html`<span
      class="summary"
      dir=${getDirection(row, 'auto')}
      lang=${ifDefined(row.descriptor.valueLang)}
      >${own}</span
    >`;
  if (!custom && (row.descriptor.converter || row.value instanceof RegExp))
    return renderConverted(props);
  if (
    !custom &&
    !provided &&
    !row.descriptor.options &&
    isLocalized(context, row)
  )
    return isPicked(context, row)
      ? renderPicker(props)
      : renderLocalized(props);
  if (!custom && !provided && Object.hasOwn(basic, name))
    return basic[name]!(props);
  const editors = loadOptional<typeof Editors>(context.host, 'editors');
  if (!editors) return renderSummary(props);
  return provided
    ? editors.renderProvided(props, name)
    : editors.renderExtra(props, name, custom);
}
