/** Adding and removing conditional formats and validation rules. */
import { html } from 'lit';
import { formatRect } from '@warlockcode/warui-core/spreadsheet/address';
import type {
  SheetMeta,
  WarConditionalFormat,
  WarRuleTest,
  WarValidationRule,
} from '@warlockcode/warui-core/spreadsheet/model';
import {
  RULE_FILL_COLOR,
  RULE_TEXT_COLOR,
} from '@warlockcode/warui-core/spreadsheet/colors';
import type { SpreadsheetUi } from '../spreadsheet-ui.js';

const tests: readonly WarRuleTest[] = [
  'greater',
  'less',
  'between',
  'equal',
  'notEqual',
  'contains',
  'empty',
  'notEmpty',
];
const types = ['list', 'number', 'integer', 'date', 'textLength'] as const;

function applyRules(ui: SpreadsheetUi, meta: Partial<SheetMeta>): void {
  if (ui.host.readonly) return;
  ui.session.commit([{ type: 'meta', sheet: ui.session.sheet, meta }], 'rules');
}

const getFieldReader = (form: HTMLFormElement) => {
  const data = new FormData(form);
  return (name: string) => {
    const value = data.get(name);
    return typeof value === 'string' ? value.trim() : '';
  };
};

const parseRuleValue = (text: string) =>
  text !== '' && !Number.isNaN(Number(text)) ? Number(text) : text;

function applyCondition(ui: SpreadsheetUi, form: HTMLFormElement): void {
  const field = getFieldReader(form);
  const rule: WarConditionalFormat = {
    range: formatRect(ui.session.range),
    when: field('when') as WarRuleTest,
    value: parseRuleValue(field('value')),
    to: parseRuleValue(field('to')),
    style: { background: field('background'), color: field('color') },
  };
  applyRules(ui, {
    conditionalFormats: [...ui.session.sheet.meta.conditionalFormats, rule],
  });
}

function applyValidation(ui: SpreadsheetUi, form: HTMLFormElement): void {
  const field = getFieldReader(form);
  const type = field('type') as WarValidationRule['type'];
  const limit = (name: string) =>
    field(name) === ''
      ? undefined
      : type === 'date'
        ? Date.parse(`${field(name)}T00:00:00Z`) / 86_400_000 + 25_569
        : Number(field(name));
  const rule: WarValidationRule = {
    range: formatRect(ui.session.range),
    type,
    ...(type === 'list'
      ? {
          options: field('options')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        }
      : { min: limit('min'), max: limit('max') }),
  };
  applyRules(ui, { validations: [...ui.session.sheet.meta.validations, rule] });
}

const handleSubmit = (run: (form: HTMLFormElement) => void) => (e: Event) => {
  e.preventDefault();
  run(e.target as HTMLFormElement);
};

function renderConditionForm(ui: SpreadsheetUi) {
  const t = (key: string) => ui.text(key);
  return html`<form @submit=${handleSubmit((form) => applyCondition(ui, form))}>
    <strong>${t('conditionalFormat')}</strong>
    <label
      >${t('condition')}
      <select name="when" class="focus-me">
        ${tests.map((w) => html`<option value=${w}>${t(`when_${w}`)}</option>`)}
      </select>
    </label>
    <label>${t('value')} <input type="text" name="value" /></label>
    <label>${t('upTo')} <input type="text" name="to" /></label>
    <label
      >${t('fillColor')}
      <input type="color" name="background" value=${RULE_FILL_COLOR}
    /></label>
    <label
      >${t('textColor')}
      <input type="color" name="color" value=${RULE_TEXT_COLOR}
    /></label>
    <button type="submit">${t('addRule')}</button>
  </form>`;
}

function renderValidationForm(ui: SpreadsheetUi) {
  const t = (key: string) => ui.text(key);
  return html`<form
    @submit=${handleSubmit((form) => applyValidation(ui, form))}
  >
    <strong>${t('validation')}</strong>
    <label
      >${t('type')}
      <select name="type">
        ${types.map((v) => html`<option value=${v}>${t(`type_${v}`)}</option>`)}
      </select>
    </label>
    <label>${t('listValues')} <input type="text" name="options" /></label>
    <label>${t('minimum')} <input type="text" name="min" /></label>
    <label>${t('maximum')} <input type="text" name="max" /></label>
    <button type="submit">${t('addRule')}</button>
  </form>`;
}

function renderRuleList(ui: SpreadsheetUi) {
  const { conditionalFormats, validations } = ui.session.sheet.meta;
  const t = (key: string) => ui.text(key);
  const item = (text: string, remove: () => void) =>
    html`<li>
      <span>${text}</span>
      <button
        type="button"
        aria-label="${t('removeRule')} ${text}"
        @click=${remove}
      >
        ×
      </button>
    </li>`;
  const without = <T>(list: readonly T[], i: number) =>
    list.filter((_, at) => at !== i);
  return html`<ul>
    ${conditionalFormats.map((r, i) =>
      item(`${r.range}: ${t(`when_${r.when}`)} ${r.value ?? ''}`, () =>
        applyRules(ui, { conditionalFormats: without(conditionalFormats, i) }),
      ),
    )}
    ${validations.map((r, i) =>
      item(`${r.range}: ${t(`type_${r.type}`)}`, () =>
        applyRules(ui, { validations: without(validations, i) }),
      ),
    )}
  </ul>`;
}

/** Renders the dialog of conditional formats and validation lists. */
export function renderRulesPanel(ui: SpreadsheetUi) {
  return html`${renderRuleList(ui)} ${renderConditionForm(ui)}
  ${renderValidationForm(ui)}`;
}
