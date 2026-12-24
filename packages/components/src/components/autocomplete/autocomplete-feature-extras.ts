import type { WarAutocomplete } from './war-autocomplete.js';
import { registerAutoCompleteFeature } from './autocomplete-features.js';

import { autoCompletePresets } from './autocomplete-completion.js';
import { autoCompleteFeature } from './autocomplete-features.js';
export function applyPreset(h: WarAutocomplete): void {
  if (!h.preset) return;
  const p = autoCompletePresets[h.preset];
  h.autofill = p.autofill;
  h.autofillCase = p.autofillCase;
}

/** Returns security report for the autocomplete. */
export function getSecurityReport(h: WarAutocomplete): string[] {
  const report = autoCompleteFeature('security').getAutoCompleteSecurityReport({
    historyEnabled: h.recentSearches !== undefined,
    historyPersistent: h.recentSearches?.storage !== undefined,
    sensitive: h.sensitive,
    ...(h.maxQueryLength !== undefined
      ? { maxQueryLength: h.maxQueryLength }
      : {}),
  });
  for (const r of report) h['emit']('security-warning', { message: r });
  return report;
}

/** Applies hydration for the autocomplete. */
export function applyHydration(
  h: WarAutocomplete,
  value: string,
  resolver: (value: string) => Promise<unknown>,
): void {
  h['hydratedFor'] = value;
  h.hydrating = true;
  h.requestUpdate();
  void resolver(value).then(
    (item) => {
      h.hydrating = false;
      if (item === undefined || item === null) {
        if (h.unresolvedPolicy === 'clear') h.clear();
      } else {
        const rec = item as Record<string, unknown>;
        const raw =
          typeof item === 'string' ? item : rec[h.textField || 'label'];
        const label =
          typeof raw === 'string' || typeof raw === 'number'
            ? String(raw)
            : value;
        h['model'].setInputValue(label, { emitEvent: false });
      }
      h['emit']('hydrated', {
        value,
        resolved: item !== undefined && item !== null,
      });
      h.requestUpdate();
    },
    () => {
      h.hydrating = false;
      h['emit']('hydrated', { value, resolved: false });
      h.requestUpdate();
    },
  );
}

export function resolvePending(
  h: WarAutocomplete,
  resolver: (values: readonly unknown[]) => Promise<readonly unknown[]>,
): void {
  const todo = h.selection.filter(
    (v) =>
      !h['optionModel'].find(v) &&
      !h['tagLabels'].has(v) &&
      !h['resolving'].has(v),
  );
  if (todo.length === 0) return;
  for (const v of todo) {
    h['resolving'].add(v);
    h['pendingTags'].add(v);
  }
  const key = h.valueField || 'value';
  const label = h.textField || 'label';
  void resolver(todo).then(
    (items) => {
      const found = new Set<unknown>();
      for (const item of items) {
        if (item === null || typeof item !== 'object') continue;
        const rec = item as Record<string, unknown>;
        found.add(rec[key]);
        h['tagLabels'].set(rec[key], String(rec[label] ?? rec[key]));
      }
      for (const v of todo) {
        h['pendingTags'].delete(v);
        h['resolving'].delete(v);
        if (!found.has(v)) {
          if (h.unknownValue === 'error') h['invalidTags'].set(v, 'unknown');
          if (h.unknownValue === 'hide') h['multiModel'].deselect(v);
          h['tagLabels'].set(v, String(v));
        }
      }
      h['emit']('values-resolved', { values: todo, resolved: [...found] });
      h.requestUpdate();
    },
    () => {
      for (const v of todo) {
        h['pendingTags'].delete(v);
        h['resolving'].delete(v);
        h['tagLabels'].set(v, String(v));
      }
      h.requestUpdate();
    },
  );
  h.requestUpdate();
}

registerAutoCompleteFeature('extras', {
  applyPreset,
  getSecurityReport: getSecurityReport,
  applyHydration: applyHydration,
  resolvePending,
});

// Names published in 2.0.0.
export { getSecurityReport as securityReport, applyHydration as hydrate };
