import type { ValueChangeDetail } from '@warlockcode/warui-core/listbox/value-model';
import type { AutocompleteHost } from './autocomplete-host.js';
import { applyEditCompletion } from './autocomplete-values-validation.js';

/** Executes getModelProps for WarAutocomplete. */
export function getModelProps(host: AutocompleteHost): import('@warlockcode/warui-core').ValueModelProps<unknown> {
  return {
    getOptionLabel: (value: unknown) =>
      host.optionModel.find(value)?.label ??
      (typeof value === 'string' ? value : String(value)),
    allowCustomValue: host.freeText,
    ...(host.compareWith ? { compareWith: host.compareWith } : {}),
    ...(host.beforeValueChange
      ? { beforeValueChange: host.beforeValueChange }
      : {}),
    ...(host.parseInput ? { parseInput: host.parseInput } : {}),
    ...(host.deserializeValue
      ? { deserializeValue: host.deserializeValue }
      : {}),
    ...(host.vetoTimeoutMs !== undefined
      ? { vetoTimeoutMs: host.vetoTimeoutMs }
      : {}),
    onStateChange: (state: { dirty: boolean; touched: boolean }) =>
      host.emit('state-change', state),
    onCleared: (detail: { hadValue: boolean }) =>
      host.emit('cleared', detail),
    escapeBehavior: host.escapeBehavior,
    blurBehavior: host.blurBehavior,
    clearable: host.clearable,
    readOnly: host.readonly,
    disabled: host.disabled,
    required: host.required,
    name: host.name,
    findOptionByLabel: (text: string) => {
      const folded = text.trim().toLowerCase();
      const hit = host.optionModel.options.find(
        (o) => o.label.toLowerCase() === folded && !o.disabled,
      );
      return hit ? host.optionModel.committedOf(hit) : undefined;
    },
  };
}

/** Executes handleValueChange for WarAutocomplete. */
export function handleValueChange(host: AutocompleteHost, value: unknown, detail: ValueChangeDetail<unknown>,): void {
  host.syncingValue = true;
  host.value =
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
      ? String(value)
      : '';
  host.syncingValue = false;
  host.typed = false;
  if (!host.isReplaying) {
    host.undoStack.push(host.lastCommitted);
    if (host.undoStack.length > 100) host.undoStack.shift();
    host.redoStack = [];
  }
  host.lastCommitted = host.value;
  applyEditCompletion(host);
  host.emit('change', { value, reason: detail.reason });
}

/** Handles handleConnectivity callback for WarAutocomplete. */
export function handleConnectivity(host: AutocompleteHost): void {
  const online = host.isOffline ? !host.isOffline() : navigator.onLine;
  host.emit('connectivity-change', { online });
  host.requestUpdate();
  if (online && host.source?.offlineFallback) host.source.refresh();
}

/** Computes getRequestError for WarAutocomplete. */
export function getRequestError(host: AutocompleteHost): unknown {
  return host.source?.error;
}

/** Computes getActiveItem for WarAutocomplete. */
export function getActiveItem(host: AutocompleteHost): unknown {
  return host.tracker.active?.item;
}
