import type { MultiSelectPasteSummary } from './ms-create.js';
import type { MultiSelectHost } from './multi-select-host.js';
import { multiSelectCheckEntry, multiSelectPasteSummary, multiSelectSplitPaste } from './ms-create.js';
import { multiSelectNormalizeOptions } from './ms-options.js';
import { MULTI_SELECT_MODERATE_POLICY, MULTI_SELECT_STRICT_POLICY, multiSelectParsePaste, multiSelectSanitizeHtml, multiSelectSanitizeText } from './ms-safety.js';
import { computeResults } from './multi-select-open-state.js';
import { persist } from './multi-select-persistence.js';

/** Handles onPaste callback for WarMultiSelect. */
export function onPaste(host: MultiSelectHost, event: ClipboardEvent): void {
  if (!host.allowCreate || host.locked) return;
  const text = event.clipboardData?.getData('text') ?? '';
  if (text === '') return;
  event.preventDefault();
  host.pasteEntries(text);
}

/** Executes create for WarMultiSelect. */
export function create(host: MultiSelectHost, text: string): boolean {
  if (host.locked) return false;
  const checked = checkEntryText(host, text);
  if (!checked.ok) {
    // `errorMessages` may word the codes (`pattern`, `too-long`, ...).
    host.entryError = host.errorMessages?.[checked.error] ?? checked.error;
    host.emit('entry-error', { text: checked.text, error: checked.error });
    host.requestUpdate();
    return false;
  }
  host.entryError = '';
  let label = checked.text;
  if (host.beforeCreate) {
    const r = host.beforeCreate(label);
    if (r === false) return false;
    if (typeof r === 'string' && r.trim() !== '') label = r.trim();
  }
  const { match, value, added } = selectEntryValue(host, label);
  host.query = '';
  if (added && !match && host.createScope === 'options')
    host.options = [...multiSelectNormalizeOptions(host.options), value];
  host.results = computeResults(host);
  host.tracker.update(host.results);
  host.tracker.setActiveIndex(-1);
  if (added && !match) {
    host.createdValues = new Set([...host.createdValues, value]);
    host.emit('create', { value: label });
    if (host.createHandler) persist(host, value, label);
  }
  host.requestUpdate();
  return added;
}

/** Validates the typed text against the entry rules. */
export function checkEntryText(host: MultiSelectHost, text: string) {
  const checked = multiSelectCheckEntry(text, {
    ...(host.normalizeEntry ? { normalize: host.normalizeEntry } : {}),
    ...(host.validateEntry ? { validate: host.validateEntry } : {}),
    ...(host.entryMinLength !== undefined
      ? { minLength: host.entryMinLength }
      : {}),
    ...(host.entryMaxLength !== undefined
      ? { maxLength: host.entryMaxLength }
      : {}),
    ...(host.entryPattern !== undefined
      ? { pattern: host.entryPattern }
      : {}),
  });
  return checked;
}

/** Finds or builds the value for the entry and selects it. */
export function selectEntryValue(host: MultiSelectHost, label: string) {
  const match = host.optionModel.options.find(
    (o) => o.label.toLowerCase() === label.toLowerCase(),
  );
  const value = match
    ? host.optionModel.committedOf(match)
    : host.createOption
      ? host.createOption(label)
      : label;
  host.labelCache.set(value, match?.label ?? label);
  const added = host.model.has(value)
    ? false
    : host.model.select(value, 'api');
  return { match, value, added };
}

/** Executes retryCreate for WarMultiSelect. */
export function retryCreate(host: MultiSelectHost, text: string): boolean {
  host.failedEntries = host.failedEntries.filter((t) => t !== text);
  host.entryError = '';
  return host.create(text);
}

/** Executes dismissFailed for WarMultiSelect. */
export function dismissFailed(host: MultiSelectHost, text: string): void {
  host.failedEntries = host.failedEntries.filter((t) => t !== text);
  host.requestUpdate();
}

/** Executes pasteEntries for WarMultiSelect. */
export function pasteEntries(host: MultiSelectHost, text: string): MultiSelectPasteSummary {
  const tokens = multiSelectSplitPaste(text, host.pasteDelimiters);
  const rules = {
    ...(host.normalizeEntry ? { normalize: host.normalizeEntry } : {}),
    ...(host.validateEntry ? { validate: host.validateEntry } : {}),
    ...(host.entryMinLength !== undefined
      ? { minLength: host.entryMinLength }
      : {}),
    ...(host.entryMaxLength !== undefined
      ? { maxLength: host.entryMaxLength }
      : {}),
    ...(host.entryPattern !== undefined
      ? { pattern: host.entryPattern }
      : {}),
  };
  const summary = multiSelectPasteSummary(
    tokens,
    host.model.values.map(String),
    rules,
  );
  for (const t of summary.added) host.create(t);
  for (const r of summary.rejected)
    host.emit('entry-error', { text: r.text, error: r.error });
  host.lastPasteSummary = summary;
  host.emit('paste-summary', summary);
  return summary;
}

/** Executes sanitize for WarMultiSelect. */
export function sanitize(host: MultiSelectHost, html: string, preset: 'strict' | 'moderate' = 'strict'): string {
  const policy =
    preset === 'moderate'
      ? MULTI_SELECT_MODERATE_POLICY
      : MULTI_SELECT_STRICT_POLICY;
  const clean = multiSelectSanitizeHtml(html, policy, host.ownerDocument);
  return host.sanitizer ? host.sanitizer(clean) : clean;
}

/** Executes acceptAction for WarMultiSelect. */
export function acceptAction(host: MultiSelectHost, key: string, repeat = false): boolean {
  if (repeat && host.ignoreKeyRepeat) return false;
  return host.actionGuard.accept(key);
}

/** Executes parsePaste for WarMultiSelect. */
export function parsePaste(host: MultiSelectHost, text: string): { tokens: string[]; truncated: boolean } {
  const out = multiSelectParsePaste(
    text,
    host.pasteDelimiters ?? ',;',
    host.maxPasteTokens,
  );
  host.emit('paste-result', out);
  return out;
}

/** Executes checkCreate for WarMultiSelect. */
export function checkCreate(host: MultiSelectHost, text: string): string | undefined {
  const t = host.createNormalize ? multiSelectSanitizeText(text) : text;
  if (t === '') return undefined;
  const verdict = host.validateCreate ? host.validateCreate(t) : true;
  if (verdict === false) {
    host.emit('create-rejected', { text });
    return undefined;
  }
  return typeof verdict === 'string' ? verdict : t;
}
