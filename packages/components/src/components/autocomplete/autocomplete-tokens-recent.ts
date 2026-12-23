import { emitAnnounce } from './autocomplete-tags-values.js';
import { autoCompleteFindCompletion } from './autocomplete-completion.js';
import type { AutocompleteHost } from './autocomplete-host.js';
import { getEffectiveAutofill } from './autocomplete-multi-overflow.js';

/** Executes updateCompletion for WarAutocomplete. */
export function updateCompletion(host: AutocompleteHost, text: string, event: InputEvent): void {
  host.pendingCompletion = undefined;
  if (
    getEffectiveAutofill(host) === 'none' ||
    host.model.isComposing ||
    event.isComposing
  )
    return;
  const type = event.inputType ?? '';
  if (type.startsWith('delete')) return;
  if (type === 'insertFromPaste' && !host.autofillOnPaste) return;
  const labels = host.results.filter((o) => !o.disabled).map((o) => o.label);
  host.pendingCompletion = autoCompleteFindCompletion(
    text,
    labels,
    host.completionMatcher,
    host.autofillCase,
  );
  if (host.pendingCompletion)
    emitAnnounce(host, 
      `${host.pendingCompletion.label}, press ${getEffectiveAutofill(host) === 'ghost' ? 'Right Arrow' : 'Enter'} to accept`,
    );
}

/** Executes setTokens for WarAutocomplete. */
export function setTokens(host: AutocompleteHost, tokens: Readonly<Record<string, string>>): void {
  for (const [k, v] of Object.entries(tokens)) {
    const name = k.startsWith('--') ? k : `--${k}`;
    host.themeTokens[name] = v;
    host.style.setProperty(name, v);
  }
  host.emit('theme-change', { tokens: { ...host.themeTokens } });
}

/** Executes getThemeTokens for WarAutocomplete. */
export function getThemeTokens(host: AutocompleteHost): Readonly<Record<string, string>> {
  return { ...host.themeTokens };
}

/** Executes getRecent for WarAutocomplete. */
export function getRecent(host: AutocompleteHost): readonly string[] {
  return host.history?.recents().map((e) => e.text) ?? [];
}

/** Executes applyRemoveRecent for WarAutocomplete. */
export function applyRemoveRecent(host: AutocompleteHost, text: string): boolean {
  const done = host.history?.remove(text) ?? false;
  if (done) host.applyRefreshSections();
  return done;
}

/** Executes applyAddRecent for WarAutocomplete. */
export function applyAddRecent(host: AutocompleteHost, text: string): boolean {
  const done = host.history?.record(text, 'select') ?? false;
  if (done) host.applyRefreshSections();
  return done;
}

/** Executes setRecent for WarAutocomplete. */
export function setRecent(host: AutocompleteHost, list: readonly string[]): void {
  host.history?.clear();
  for (const text of [...list].reverse())
    host.history?.record(text, 'select');
  host.applyRefreshSections();
}

/** Executes computeExportRecent for WarAutocomplete. */
export function computeExportRecent(host: AutocompleteHost): string {
  return host.history?.export() ?? '[]';
}

/** Executes applyImportRecent for WarAutocomplete. */
export function applyImportRecent(host: AutocompleteHost, json: string, options: { mode?: 'replace' | 'merge' } = {},): boolean {
  const ok = host.history?.import(json, options.mode ?? 'merge') ?? false;
  if (ok) host.applyRefreshSections();
  return ok;
}

/** Executes applyStartEdit for WarAutocomplete. */
export function applyStartEdit(host: AutocompleteHost, seed?: string): void {
  if (seed !== undefined) {
    host.typed = true;
    host.model.setInputValue(seed, { emitEvent: true });
  }
  host.setOpen(true);
  host.input?.focus();
  host.emit('edit-start', { seed });
}

/** Executes applyUndo for WarAutocomplete. */
export function applyUndo(host: AutocompleteHost): boolean {
  const prev = host.undoStack.pop();
  if (prev === undefined) return false;
  host.redoStack.push(host.value);
  return applyReplay(host, prev);
}

/** Executes applyRedo for WarAutocomplete. */
export function applyRedo(host: AutocompleteHost): boolean {
  const next = host.redoStack.pop();
  if (next === undefined) return false;
  host.undoStack.push(host.value);
  return applyReplay(host, next);
}

/** Executes applyReplay for WarAutocomplete. */
export function applyReplay(host: AutocompleteHost, value: string): boolean {
  host.isReplaying = true;
  host.value = value;
  host.lastCommitted = value;
  const hit = host.optionModel.options.find((o) => String(o.value) === value);
  host.model.setValue(hit ? host.optionModel.committedOf(hit) : value, {
    emitEvent: false,
  });
  host.isReplaying = false;
  host.requestUpdate();
  host.emit('history-step', { value });
  return true;
}

/** Executes setConsent for WarAutocomplete. */
export function setConsent(host: AutocompleteHost, granted: boolean): void {
  host.isConsentGranted = granted;
  host.history?.reload();
  host.applyRefreshSections();
}

/** Executes applyClearRecent for WarAutocomplete. */
export function applyClearRecent(host: AutocompleteHost, options: { includePins?: boolean } = {}): void {
  host.history?.clear(options.includePins === false);
  host.applyRefreshSections();
}

/** Executes applyPinRecent for WarAutocomplete. */
export function applyPinRecent(host: AutocompleteHost, text: string, pinned = true): boolean {
  return host.history?.pin(text, pinned) ?? false;
}

/** Executes emitRecent for WarAutocomplete. */
export function emitRecent(host: AutocompleteHost, text: string, trigger: 'select' | 'enter' | 'blur' | 'create' = 'select',): void {
  if (host.history?.record(text, trigger)) host.applyRefreshSections();
}

// Public name kept at this path; the code lives with the sheet feature.
export { handleSheetPointerDown } from './autocomplete-sheet-swipe.js';
