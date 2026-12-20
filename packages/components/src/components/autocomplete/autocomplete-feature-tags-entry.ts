import { autoCompleteEntryKey, autoCompleteTokenize } from './autocomplete-entry.js';
import type { WarAutocomplete } from './war-autocomplete.js';

export function addTag(h: WarAutocomplete, raw: string): boolean {
  const text = h['entryText'](raw);
  if (!text) return false;
  const key = (t: string) => autoCompleteEntryKey(t, h.duplicateCompare);
  const known = h['optionModel'].options.find(
    (o) => key(o.label) === key(text),
  );
  if (known && h.matchExistingOnCreate) {
    const value = h['optionModel'].committedOf(known);
    if (h['multiModel'].has(value) && h.duplicatePolicy !== 'allow') {
      h['emit']('duplicate', { text, policy: h.duplicatePolicy });
      return h['reject'](text, 'duplicate');
    }
    return h['multiModel'].select(value);
  }
  if (!h['freeText']) return false;
  if (h.maxEntryLength && text.length > h.maxEntryLength)
    return h['reject'](text, 'max-length');
  if (h.maxCreated !== undefined && h['createdValues'].size >= h.maxCreated) {
    h['emit']('limit', { kind: 'created', limit: h.maxCreated });
    return h['reject'](text, 'max-created');
  }
  if (
    h.duplicatePolicy !== 'allow' &&
    h.selection.some((v) => key(h['tagText'](v)) === key(text))
  ) {
    h['emit']('duplicate', { text, policy: h.duplicatePolicy });
    h['activeTag'] = h.selection.findIndex(
      (v) => key(h['tagText'](v)) === key(text),
    );
    return h['reject'](text, 'duplicate');
  }
  const verdict = h.validateEntry?.(text);
  if (verdict instanceof Promise) {
    void verdict.then((v) => finishEntry(h, text, v));
    return true;
  }
  return finishEntry(h, text, verdict ?? true);
}

export function finishEntry(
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
    return h['reject'](text, 'invalid', message);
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
    h['announce'](`${text} created`);
  }
  return added;
}

export function tokenize(h: WarAutocomplete, text: string): number {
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
  return commitTokens(h, text, parts);
}

export function commitTokens(
  h: WarAutocomplete,
  text: string,
  parts: readonly string[],
): number {
  const before = h.selection;
  let n = 0;
  for (const part of parts) if (addTag(h, part)) n++;
  if (n > 0) h['tokenizeSnapshot'] = { values: before, text };
  h['announce'](`${n} of ${parts.length} entries added`);
  return n;
}

export function confirmPastePreview(h: WarAutocomplete): number {
  const rows = h['pastePreview']?.rows.filter((r) => r.selected) ?? [];
  h['pastePreview'] = undefined;
  const n = commitTokens(
    h,
    rows.map((r) => r.text).join('\n'),
    rows.map((r) => r.text),
  );
  h.requestUpdate();
  return n;
}

export function cancelPastePreview(h: WarAutocomplete): void {
  h['pastePreview'] = undefined;
  h.requestUpdate();
}

export function tagEditable(h: WarAutocomplete, value: unknown): boolean {
  return (
    (h.editableTokens === 'all' ||
      (h.editableTokens === 'created' && h['createdValues'].has(value))) &&
    !h.isTagLocked(value)
  );
}

export function startTagEdit(h: WarAutocomplete, index: number): void {
  h['tagEditing'] = index;
  h['tagEditError'] = '';
  h.requestUpdate();
  void h.updateComplete.then(() =>
    h.shadowRoot?.querySelector<HTMLInputElement>('[part=tag-edit]')?.focus(),
  );
}

export function finishTagEdit(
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
  if (addTag(h, text)) {
    h['emit']('token-edit', { from: h['tagText'](old), to: text });
    h['tagEditing'] = -1;
  } else {
    h['multiModel'].select(old, 'api');
    h['tagEditError'] = h['invalidTags'].get(text) ?? 'Invalid entry';
  }
  h.requestUpdate();
}
