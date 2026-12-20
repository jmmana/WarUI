import { type WarColorPickerColor, serializeColor, normalize } from './color.js';
import type { SwatchesHost } from './features.js';

type Rec = Record<string, unknown>;

type Full = Required<WarColorPickerColor>;

export const rec = (host: SwatchesHost) => host as unknown as Rec;

export interface WarColorPickerValidator {
  message: string;
  validate(value: string | null): boolean;
}

export type WarColorPickerChangeReason =
  'user' | 'clear' | 'reset' | 'form-reset' | 'api' | 'live';

interface St {
  empty: boolean;
  inited: boolean;
  wired: boolean;
  committed: Full | null;
  baseline: string | null;
  dirty: boolean;
  touched: boolean;
  custom: string;
  show: boolean;
  reason?: WarColorPickerChangeReason;
  source?: string;
  ownDisabled: boolean;
  formDisabled: boolean;
  controlled?: boolean;
  warned: boolean;
  internals?: ElementInternals;
  pendingClose?: boolean;
  openBase?: string | null;
  lastEmit?: string;
  frame?: number;
  initialDefault?: unknown;
  hasDefault: boolean;
}

const states = new WeakMap<SwatchesHost, St>();

export const S = (host: SwatchesHost): St => {
  let s = states.get(host);
  if (!s)
    states.set(
      host,
      (s = {
        empty: false,
        inited: false,
        wired: false,
        committed: null,
        baseline: null,
        dirty: false,
        touched: false,
        custom: '',
        show: false,
        ownDisabled: false,
        formDisabled: false,
        warned: false,
        hasDefault: false,
      }),
    );
  return s;
};

export const cfg = <T>(host: SwatchesHost, name: string, fallback: T): T =>
  (rec(host)[name] as T | undefined) ?? fallback;

export const isBlank = (v: unknown) =>
  v === null || (typeof v === 'string' && v.trim() === '');

export const hex = (c: Full) => serializeColor(c, 'hex');

/** Empty value representation: null by default, '' with emptyValue ''. */
export const emptyOut = (host: SwatchesHost): null | '' =>
  rec(host).emptyValue === '' ? '' : null;

export const current = (host: SwatchesHost): Full => normalize(host.color);

export const textValue = (host: SwatchesHost): string | null => {
  const s = S(host);
  if (s.empty) return null;
  const c = s.committed ?? current(host);
  const f = cfg<string>(host, 'submitFormat', 'hex');
  if (f === 'rgb' || f === 'hsl') return serializeColor(c, f);
  if (f === 'hex' && cfg<boolean>(host, 'includeAlphaInSubmit', true) === false)
    return hex({ ...c, a: 1 });
  return hex(c);
};

export const mutable = (host: SwatchesHost, action: string): boolean => {
  if (!host.disabled && !host.readonly) return true;
  console.debug(
    `WarColorPicker: ${action}() ignored while ${host.disabled ? 'disabled' : 'read-only'}.`,
  );
  return false;
};


export type State = ReturnType<typeof S>;
