import { cascadingSelectToggle, type CascadingNode } from './cascading-model.js';
import type { CascadingChangeDetail } from './cascading-select-types.js';
import type { CascadingSelectHost } from './cascading-select-host.js';
import { getCascadingSelectInternals } from './cascading-select-internals.js';
import { strict, syncFromValue, commit, afterChange, serialize } from './cascading-select-state.js';
import { handleInternalsReport } from '../../functions/form/handle-internals-report.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';

/** Executes setValue for WarCascadingSelect. */
export function setValue(host: CascadingSelectHost, value: unknown, source: CascadingChangeDetail['source'] = 'api',): void {
  const internals = getCascadingSelectInternals(host);
  host.value = value;
  syncFromValue(host);
  internals.dirty = true;
  afterChange(host, source, false);
}

/** Executes clear for WarCascadingSelect. */
export function clear(host: CascadingSelectHost): void {
  const internals = getCascadingSelectInternals(host);
  internals.query = '';
  commit(host, new Set(), 'clear');
  host.value = host.multiple ? [] : null;
}

/** Executes reset for WarCascadingSelect. */
export function reset(host: CascadingSelectHost): void {
  const internals = getCascadingSelectInternals(host);
  host.value =
    host.defaultValue === undefined
      ? host.multiple
        ? []
        : null
      : host.defaultValue;
  syncFromValue(host);
  internals.dirty = false;
  afterChange(host, 'reset', true);
}

/** Executes formResetCallback for WarCascadingSelect. */
export function formResetCallback(host: CascadingSelectHost): void {
  host.reset();
}

/** Executes formDisabledCallback for WarCascadingSelect. */
export function formDisabledCallback(host: CascadingSelectHost, disabled: boolean): void {
  host.disabled = disabled;
}

/** Executes formStateRestoreCallback for WarCascadingSelect. */
export function formStateRestoreCallback(host: CascadingSelectHost, state: string | File | FormData | null): void {
  if (typeof state === 'string') {
    try {
      host.setValue(JSON.parse(state) as unknown);
    } catch {
      /* ignore */
    }
  }
}

/** Executes syncForm for WarCascadingSelect. */
export function syncForm(host: CascadingSelectHost): void {
  const privState = getCascadingSelectInternals(host);
  const nodes = host.selectedNodes;
  const internals = host.internals;
  if (internals?.setFormValue && host.name) {
    if (host.multiple) {
      const data = new FormData();
      for (const n of nodes) data.append(host.name, serialize(host, n));
      setInternalsFormValue(internals, data, JSON.stringify(host.value));
    } else
      setInternalsFormValue(internals,
        nodes[0] ? serialize(host, nodes[0]) : '',
        JSON.stringify(host.value),
      );
  }
  let message: string | null = null;
  if (host.required && nodes.length === 0) message = host.msgs.required;
  for (const validator of host.validators ?? []) {
    const result = validator(host.value);
    if (!message && result) message = result;
  }
  const valid = message === null;
  privState.message = message ?? '';
  if (internals?.setValidity) {
    if (valid) setInternalsValidity(internals, {});
    else
      setInternalsValidity(internals,
        nodes.length === 0 && host.required
          ? { valueMissing: true }
          : { customError: true },
        message ?? '',
      );
  }
  if (valid !== privState.valid) {
    privState.valid = valid;
    host.emit('validitychange', { valid, message });
  }
}

/** Executes checkValidity for WarCascadingSelect. */
export function checkValidity(host: CascadingSelectHost): boolean {
  const internals = getCascadingSelectInternals(host);
  syncForm(host);
  return internals.valid;
}

/** Executes reportValidity for WarCascadingSelect. */
export function reportValidity(host: CascadingSelectHost): boolean {
  const internals = getCascadingSelectInternals(host);
  internals.touched = true;
  host.requestUpdate();
  syncForm(host);
  return host.internals?.reportValidity
    ? handleInternalsReport(host.internals)
    : internals.valid;
}

/** Computes validationMessage for WarCascadingSelect. */
export function validationMessage(host: CascadingSelectHost): string {
  return host.internals?.validationMessage ?? '';
}

/** Executes removeTag for WarCascadingSelect. */
export function removeTag(host: CascadingSelectHost, node: CascadingNode): void {
  const internals = getCascadingSelectInternals(host);
  commit(host, 
    cascadingSelectToggle(internals.checked, node, strict(host), false),
  );
}
