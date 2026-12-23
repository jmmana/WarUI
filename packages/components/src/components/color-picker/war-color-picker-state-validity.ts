import type { SwatchesHost } from './features.js';
import { S, textValue, cfg, type WarColorPickerValidator } from './war-color-picker-state-internals.js';

/* ---------- validity ---------- */
export interface WarColorPickerValidity {
  valueMissing: boolean;
  customError: boolean;
  valid: boolean;
}

export function failing(host: SwatchesHost): string {
  const s = S(host);
  const v = textValue(host);
  if (cfg(host, 'required', false) && s.empty)
    return cfg(host, 'errorMessage', 'Please choose a color.');
  if (s.custom) return s.custom;
  for (const rule of cfg<WarColorPickerValidator[]>(host, 'validators', []))
    if (!rule.validate(v)) return rule.message;
  return '';
}

export const validity = (host: SwatchesHost): WarColorPickerValidity => {
  const s = S(host);
  const missing = Boolean(cfg(host, 'required', false)) && s.empty;
  const custom =
    Boolean(s.custom) ||
    cfg<WarColorPickerValidator[]>(host, 'validators', []).some(
      (r) => !r.validate(textValue(host)),
    );
  return {
    valueMissing: missing,
    customError: custom,
    valid: !missing && !custom,
  };
};

export function checkValidity(host: SwatchesHost): boolean {
  if (host.disabled) return true;
  const ok = validity(host).valid;
  if (!ok) host.dispatchEvent(new Event('invalid', { cancelable: true }));
  return ok;
}

export function reportValidity(host: SwatchesHost): boolean {
  const ok = checkValidity(host);
  S(host).show = !ok;
  host.requestUpdate();
  return ok;
}
