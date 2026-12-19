import './formats.js';
import { type SwatchesHost, features } from './features.js';
import { WarColorPicker } from './war-color-picker.js';
import { S, textValue, isBlank } from './war-color-picker-state-internals.js';
import { initState, wireValueListeners, wireInteractionListeners } from './war-color-picker-state-listeners.js';
import { syncControlled, syncFormState, sheets, adoptStateStyles, syncSwatchState, ensureElement } from './war-color-picker-state-sync.js';
import { clear, reset, setValue, snapshot, flags } from './war-color-picker-state-actions.js';
import { checkValidity, reportValidity, validity, failing } from './war-color-picker-state-validity.js';

function after(host: SwatchesHost): void {
  const s = S(host);
  const root = host.shadowRoot;
  if (!s.inited) {
    s.inited = true;
    initState(host, s);
  }
  if (!s.wired) {
    s.wired = true;
    wireValueListeners(host, s);
    wireInteractionListeners(host, s);
  }
  syncControlled(host, s);
  syncFormState(host, s, root);
  if (!root) return;
  if (!sheets.has(root) && typeof CSSStyleSheet !== 'undefined')
    adoptStateStyles(root);
  const trigger = root.querySelector<HTMLElement>('.trigger');
  const swatch = trigger?.querySelector<HTMLElement>('.swatch');
  if (swatch && trigger) syncSwatchState(host, s, root, trigger, swatch);
  ensureElement(
    '.state-live',
    () =>
      Object.assign(host.ownerDocument.createElement('span'), {
        className: 'state-live',
      }),
    root,
  ).setAttribute('role', 'status');
}


/* ---------- API ---------- */
const flagged = (host: SwatchesHost) => ({
  dirty: S(host).dirty,
  touched: S(host).touched,
  pristine: !S(host).dirty,
});

for (const [name, type] of [
  ['required', Boolean],
  ['clearable', Boolean],
  ['resettable', Boolean],
  ['devWarnings', Boolean],
] as const)
  WarColorPicker.createProperty(name, { type, attribute: false });

for (const name of [
  'emptyValue',
  'emptyStart',
  'placeholder',
  'clearLabel',
  'resetLabel',
  'resetValue',
  'errorMessage',
  'validators',
  'submitFormat',
  'includeAlphaInSubmit',
  'changeTiming',
])
  WarColorPicker.createProperty(name, { attribute: false });

const proto = WarColorPicker.prototype as unknown as SwatchesHost;

Object.defineProperties(proto, {
  clear: {
    value(this: SwatchesHost) {
      return clear(this);
    },
  },
  reset: {
    value(this: SwatchesHost) {
      return reset(this);
    },
  },
  setValue: {
    value(this: SwatchesHost, value: unknown, options?: { emit?: boolean }) {
      setValue(this, value, options);
    },
  },
  applyStaged: {
    value(this: SwatchesHost) {
      const h = this as unknown as {
        confirming: boolean;
        isOpen: boolean;
        requestOpen(o: boolean, r: string): void;
      };
      if (!h.confirming || !h.isOpen) return false;
      features.overlay?.apply(this as never);
      return true;
    },
  },
  discardStaged: {
    value(this: SwatchesHost) {
      const h = this as unknown as {
        confirming: boolean;
        isOpen: boolean;
        requestOpen(o: boolean, r: string): void;
      };
      if (!h.confirming || !h.isOpen) return false;
      h.requestOpen(false, 'escape');
      return true;
    },
  },
  checkValidity: {
    value(this: SwatchesHost) {
      return checkValidity(this);
    },
  },
  reportValidity: {
    value(this: SwatchesHost) {
      return reportValidity(this);
    },
  },
  setCustomValidity: {
    value(this: SwatchesHost, message: string) {
      S(this).custom = message;
      this.requestUpdate();
    },
  },
  markPristine: {
    value(this: SwatchesHost) {
      const s = S(this);
      const before = snapshot(this);
      s.baseline = textValue(this);
      flags(this, before);
      this.requestUpdate();
    },
  },
  markUntouched: {
    value(this: SwatchesHost) {
      const s = S(this);
      const before = snapshot(this);
      s.touched = false;
      s.show = false;
      flags(this, before);
      this.requestUpdate();
    },
  },
  formResetCallback: {
    value(this: SwatchesHost) {
      const s = S(this);
      s.custom = '';
      s.show = false;
      const was = s.touched;
      s.touched = false;
      const t = s.hasDefault ? s.initialDefault : undefined;
      (this as unknown as { close?: () => void }).close?.();
      s.reason = 'form-reset';
      if (t === undefined || isBlank(t)) {
        if (!s.empty) clear(this);
      } else {
        s.empty = false;
        (this as unknown as { setColor(c: unknown): void }).setColor(t);
      }
      s.reason = undefined;
      s.baseline = textValue(this);
      s.dirty = false;
      if (was)
        this.event('interactionStateChange', {
          dirty: false,
          touched: false,
          pristine: true,
        });
      this.requestUpdate();
    },
  },
  formDisabledCallback: {
    value(this: SwatchesHost, disabled: boolean) {
      const s = S(this);
      if (disabled && !s.formDisabled) s.ownDisabled = this.disabled;
      s.formDisabled = disabled;
      this.disabled = disabled || s.ownDisabled;
      this.requestUpdate();
    },
  },
  formStateRestoreCallback: {
    value(this: SwatchesHost, state: unknown) {
      if (typeof state === 'string') {
        try {
          setValue(this, state);
        } catch {
          /* ignore an unusable restored state */
        }
      }
    },
  },
  readOnly: {
    get(this: SwatchesHost) {
      return this.readonly;
    },
    set(this: SwatchesHost, v: boolean) {
      this.readonly = Boolean(v);
    },
  },
  empty: {
    get(this: SwatchesHost) {
      return S(this).empty;
    },
  },
  dirty: {
    get(this: SwatchesHost) {
      return S(this).dirty;
    },
  },
  touched: {
    get(this: SwatchesHost) {
      return S(this).touched;
    },
  },
  pristine: {
    get(this: SwatchesHost) {
      return !S(this).dirty;
    },
  },
  interactionState: {
    get(this: SwatchesHost) {
      return flagged(this);
    },
  },
  validity: {
    get(this: SwatchesHost) {
      return validity(this);
    },
  },
  validationMessage: {
    get(this: SwatchesHost) {
      return failing(this);
    },
  },
  willValidate: {
    get(this: SwatchesHost) {
      return !this.disabled;
    },
  },
  invalid: {
    get(this: SwatchesHost) {
      return !validity(this).valid;
    },
  },
  form: {
    get(this: SwatchesHost) {
      return S(this).internals?.form ?? null;
    },
  },
  formValue: {
    get(this: SwatchesHost) {
      return textValue(this);
    },
  },
  name: {
    get(this: SwatchesHost) {
      return this.getAttribute('name') ?? '';
    },
    set(this: SwatchesHost, v: string) {
      this.setAttribute('name', v);
    },
  },
});

features.after.push(after);
export type { WarColorPickerValidator, WarColorPickerChangeReason } from './war-color-picker-state-internals.js';
export type { WarColorPickerValidity } from './war-color-picker-state-validity.js';
