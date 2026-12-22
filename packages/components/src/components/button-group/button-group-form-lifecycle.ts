import type { ButtonGroupHost } from './button-group-host.js';
import { sameValue, serialize } from './group-selection.js';
import {
  resolveStorage,
  clearPersistedChoice,
} from './button-group-toolbar.js';
import { getVisibleButtons } from './button-group-layout-state.js';
import { getTRaw } from './button-group-locale-formatting.js';
import { limits, buttonValue, getButtonValues, getOrdered } from './button-group-value-queries.js';
import { getDefaultList } from './button-group-mixed-selection.js';
import { setSelection } from './button-group-selection-actions.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';

/** Executes getOptionData for WarButtonGroup. */
export function getOptionData(
  host: ButtonGroupHost,
  target?: unknown,
): unknown {
  if (target instanceof HTMLElement) return host.optionData.get(target);
  const val = target === undefined ? host.current()[0] : target;
  const button = host
    .buttons()
    .find((b) => sameValue(buttonValue(host, b), val));
  return button ? host.optionData.get(button) : undefined;
}
/** Executes applyClearPersisted for WarButtonGroup. */
export function applyClearPersisted(host: ButtonGroupHost): boolean {
  const key = host.persistKey?.trim();
  if (!key) return false;
  const storage = resolveStorage(
    host.persistStorage,
    host.ownerDocument.defaultView,
  );
  const ok = clearPersistedChoice(storage, key);
  host.emit('button-group-persist', { action: 'clear', key, ok });
  return ok;
}
/** Handles handleClear callback for WarButtonGroup. */
export function handleClear(host: ButtonGroupHost): void {
  if (host.readOnly || host.disabled) return;
  if (host.clear() && !host.controlled) {
    getVisibleButtons(host)[0]
      ?.shadowRoot?.querySelector<HTMLElement>('[part="base"]')
      ?.focus();
  }
}
/** Executes syncForm for WarButtonGroup. */
export function syncForm(host: ButtonGroupHost): void {
  const internals = host.internals;
  if (!internals) return;
  const selecting = host.mode !== 'action';
  const picked = selecting ? host.current() : [];
  if (host.name && picked.length > 0 && !host.disabledByForm) {
    const data = new FormData();
    for (const value of picked) data.append(host.name, serialize(value));
    setInternalsFormValue(internals, data);
  } else {
    setInternalsFormValue(internals, null);
  }
  const { min } = limits(host);
  const anchor =
    host.shadowRoot?.querySelector<HTMLElement>('[part="group"]') ?? undefined;
  if (selecting && picked.length === 0 && min > 0) {
    setInternalsValidity(
      internals,
      { valueMissing: true },
      getTRaw(host, 'selectionRequired'),
      anchor,
    );
  } else if (selecting && picked.length < min) {
    setInternalsValidity(
      internals,
      { rangeUnderflow: true },
      getTRaw(host, 'selectionMin', { n: min }),
      anchor,
    );
  } else {
    setInternalsValidity(internals, {});
  }
}
/** Executes formResetCallback for WarButtonGroup. */
export function formResetCallback(host: ButtonGroupHost): void {
  if (host.mode !== 'action')
    setSelection(host, getOrdered(host, getDefaultList(host)));
}
/** Executes formDisabledCallback for WarButtonGroup. */
export function formDisabledCallback(
  host: ButtonGroupHost,
  disabled: boolean,
): void {
  host.disabledByForm = disabled;
  host.requestUpdate();
}
/** Executes formStateRestoreCallback for WarButtonGroup. */
export function formStateRestoreCallback(
  host: ButtonGroupHost,
  state: string | File | FormData | null,
): void {
  if (host.mode === 'action' || state === null || state instanceof File) return;
  const wanted =
    typeof state === 'string' ? [state] : state.getAll(host.name).map(String);
  setSelection(host, 
    getButtonValues(host).filter((value) => wanted.includes(serialize(value))),
  );
}
