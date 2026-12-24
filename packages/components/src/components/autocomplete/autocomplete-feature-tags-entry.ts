import { getAutocompleteHost } from './autocomplete-host.js';
import { getEntryText } from './autocomplete-tags-values.js';
import { emitAnnounce } from './autocomplete-tags-values.js';
import { applyReject } from './autocomplete-tags-values.js';
import { autoCompleteEntryKey, autoCompleteTokenize } from './autocomplete-entry.js';
import type { WarAutocomplete } from './war-autocomplete.js';

/** Applies add tag for the autocomplete. */
export function applyAddTag(h: WarAutocomplete, raw: string): boolean {
  const text = getEntryText(getAutocompleteHost(h), raw);
  if (!text) return false;
  const key = (t: string) => autoCompleteEntryKey(t, h.duplicateCompare);
  const known = h['optionModel'].options.find(
    (o) => key(o.label) === key(text),
  );
  if (known && h.matchExistingOnCreate) {
    const value = h['optionModel'].committedOf(known);
    if (h['multiModel'].has(value) && h.duplicatePolicy !== 'allow') {
      h['emit']('duplicate', { text, policy: h.duplicatePolicy });
      return applyReject(getAutocompleteHost(h), text, 'duplicate');
    }
    return h['multiModel'].select(value);
  }
  if (!h['freeText']) return false;
  if (h.maxEntryLength && text.length > h.maxEntryLength)
    return applyReject(getAutocompleteHost(h), text, 'max-length');
  if (h.maxCreated !== undefined && h['createdValues'].size >= h.maxCreated) {
    h['emit']('limit', { kind: 'created', limit: h.maxCreated });
    return applyReject(getAutocompleteHost(h), text, 'max-created');
  }
  if (
    h.duplicatePolicy !== 'allow' &&
    h.selection.some((v) => key(h['tagText'](v)) === key(text))
  ) {
    h['emit']('duplicate', { text, policy: h.duplicatePolicy });
    h['activeTag'] = h.selection.findIndex(
      (v) => key(h['tagText'](v)) === key(text),
    );
    return applyReject(getAutocompleteHost(h), text, 'duplicate');
  }
  const verdict = h.validateEntry?.(text);
  if (verdict instanceof Promise) {
    void verdict.then((v) => applyFinishEntry(h, text, v));
    return true;
  }
  return applyFinishEntry(h, text, verdict ?? true);
}

/** Applies finish entry for the autocomplete. */
export function applyFinishEntry(
  h: WarAutocomplete,
  text: string,
  verdict: boolean | string,
): boolean {
  if (verdict !== true) {
    const message = typeof verdict === 'string' ? verdict : undefined;
    if (h.invalidBehavior === 'keep') {
      h['invalidTags'].set(text, message ?? 'invalid');
      h['tagLabels'].set(text, text);
      h['multiModel'].select(text, 'create');
      return true;
    }
    return applyReject(getAutocompleteHost(h), text, 'invalid', message);
  }
  h['tagLabels'].set(text, text);
  h['createdValues'].add(text);
  const added = h['multiModel'].select(text, 'create');
  if (added && h.onCreate) {
    const result = h.onCreate(text);
    if (result instanceof Promise) {
      h['pendingTags'].add(text);
      h.requestUpdate();
      result.then(
        () => {
          h['pendingTags'].delete(text);
          h.requestUpdate();
        },
        () => {
          h['pendingTags'].delete(text);
          h['createdValues'].delete(text);
          h['multiModel'].deselect(text, 'api');
          h['emit']('create-error', { text });
        },
      );
    }
  }
  if (added) {
    h['emit']('create', { text });
    emitAnnounce(getAutocompleteHost(h), `${text} created`);
  }
  return added;
}

/** Parses tokens for the autocomplete. */
export function parseTokens(h: WarAutocomplete, text: string): number {
  const parts = autoCompleteTokenize(
    text,
    h.tokenSeparatorPattern ?? h.tokenSeparators,
    {
      quote: h.quoteChar,
      ...(h.maxPasteEntries ? { maxEntries: h.maxPasteEntries } : {}),
    },
  );
  if (
    h.pastePreviewThreshold !== undefined &&
    parts.length > h.pastePreviewThreshold
  ) {
    const have = new Set(h.selection.map((v) => h['tagText'](v).toLowerCase()));
    const seen = new Set<string>();
    const rows = parts.map((text) => {
      const k = text.trim().toLowerCase();
      const status: 'new' | 'existing' | 'duplicate' | 'invalid' = !k
        ? 'invalid'
        : have.has(k)
          ? 'existing'
          : seen.has(k)
            ? 'duplicate'
            : 'new';
      seen.add(k);
      return { text, status, selected: status === 'new' };
    });
    h['pastePreview'] = { rows };
    h['emit']('paste-preview', { rows: rows.map((r) => ({ ...r })) });
    h.requestUpdate();
    return 0;
  }
  return computeCommitTokens(h, text, parts);
}

/** Computes commit tokens for the autocomplete. */
export function computeCommitTokens(
  h: WarAutocomplete,
  text: string,
  parts: readonly string[],
): number {
  const before = h.selection;
  let n = 0;
  for (const part of parts) if (applyAddTag(h, part)) n++;
  if (n > 0) h['tokenizeSnapshot'] = { values: before, text };
  emitAnnounce(getAutocompleteHost(h), `${n} of ${parts.length} entries added`);
  return n;
}

/** Computes confirm paste preview for the autocomplete. */
export function computeConfirmPastePreview(h: WarAutocomplete): number {
  const rows = h['pastePreview']?.rows.filter((r) => r.selected) ?? [];
  h['pastePreview'] = undefined;
  const n = computeCommitTokens(
    h,
    rows.map((r) => r.text).join('\n'),
    rows.map((r) => r.text),
  );
  h.requestUpdate();
  return n;
}

/** Applies cancel paste preview for the autocomplete. */
export function applyCancelPastePreview(h: WarAutocomplete): void {
  h['pastePreview'] = undefined;
  h.requestUpdate();
}

/** Tells whether tag editable for the autocomplete. */
export function isTagEditable(h: WarAutocomplete, value: unknown): boolean {
  return (
    (h.editableTokens === 'all' ||
      (h.editableTokens === 'created' && h['createdValues'].has(value))) &&
    !h.isTagLocked(value)
  );
}

/** Applies start tag edit for the autocomplete. */
export function applyStartTagEdit(h: WarAutocomplete, index: number): void {
  h['tagEditing'] = index;
  h['tagEditError'] = '';
  h.requestUpdate();
  void h.updateComplete.then(() =>
    h.shadowRoot?.querySelector<HTMLInputElement>('[part=tag-edit]')?.focus(),
  );
}

/** Applies finish tag edit for the autocomplete. */
export function applyFinishTagEdit(
  h: WarAutocomplete,
  save: boolean,
  text: string,
): void {
  const index = h['tagEditing'];
  const old = h.selection[index];
  if (!save || text.trim() === h['tagText'](old)) {
    h['tagEditing'] = -1;
    h.requestUpdate();
    return;
  }
  h['multiModel'].deselect(old, 'api');
  if (applyAddTag(h, text)) {
    h['emit']('token-edit', { from: h['tagText'](old), to: text });
    h['tagEditing'] = -1;
  } else {
    h['multiModel'].select(old, 'api');
    h['tagEditError'] = h['invalidTags'].get(text) ?? 'Invalid entry';
  }
  h.requestUpdate();
}
