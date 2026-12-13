import './formats.js';
import { WarColorPicker } from './war-color-picker.js';
import { features, type SwatchesHost } from './features.js';
import {
  normalize,
  serializeColor,
  type WarColorPickerColor,
} from './color.js';

type Rec = Record<string, unknown>;
type Full = Required<WarColorPickerColor>;
const rec = (host: SwatchesHost) => host as unknown as Rec;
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
const S = (host: SwatchesHost): St => {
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
const cfg = <T>(host: SwatchesHost, name: string, fallback: T): T =>
  (rec(host)[name] as T | undefined) ?? fallback;
const isBlank = (v: unknown) =>
  v === null || (typeof v === 'string' && v.trim() === '');
const hex = (c: Full) => serializeColor(c, 'hex');
/** Empty value representation: null by default, '' with emptyValue ''. */
const emptyOut = (host: SwatchesHost): null | '' =>
  rec(host).emptyValue === '' ? '' : null;
const current = (host: SwatchesHost): Full => normalize(host.color);
const textValue = (host: SwatchesHost): string | null => {
  const s = S(host);
  if (s.empty) return null;
  const c = s.committed ?? current(host);
  const f = cfg<string>(host, 'submitFormat', 'hex');
  if (f === 'rgb' || f === 'hsl') return serializeColor(c, f);
  if (f === 'hex' && cfg<boolean>(host, 'includeAlphaInSubmit', true) === false)
    return hex({ ...c, a: 1 });
  return hex(c);
};
const mutable = (host: SwatchesHost, action: string): boolean => {
  if (!host.disabled && !host.readonly) return true;
  console.debug(
    `WarColorPicker: ${action}() ignored while ${host.disabled ? 'disabled' : 'read-only'}.`,
  );
  return false;
};

/* ---------- validity ---------- */
export interface WarColorPickerValidity {
  valueMissing: boolean;
  customError: boolean;
  valid: boolean;
}
function failing(host: SwatchesHost): string {
  const s = S(host);
  const v = textValue(host);
  if (cfg(host, 'required', false) && s.empty)
    return cfg(host, 'errorMessage', 'Please choose a color.');
  if (s.custom) return s.custom;
  for (const rule of cfg<WarColorPickerValidator[]>(host, 'validators', []))
    if (!rule.validate(v)) return rule.message;
  return '';
}
const validity = (host: SwatchesHost): WarColorPickerValidity => {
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
function checkValidity(host: SwatchesHost): boolean {
  if (host.disabled) return true;
  const ok = validity(host).valid;
  if (!ok) host.dispatchEvent(new Event('invalid', { cancelable: true }));
  return ok;
}
function reportValidity(host: SwatchesHost): boolean {
  const ok = checkValidity(host);
  S(host).show = !ok;
  host.requestUpdate();
  return ok;
}

/* ---------- state transitions ---------- */
const snapshot = (host: SwatchesHost) => ({
  value: textValue(host),
  dirty: S(host).dirty,
  touched: S(host).touched,
});
function flags(host: SwatchesHost, before: ReturnType<typeof snapshot>) {
  const s = S(host);
  const dirty = (textValue(host) ?? '') !== (s.baseline ?? '');
  const changed = dirty !== s.dirty || before.touched !== s.touched;
  s.dirty = dirty;
  if (changed)
    host.event('interactionStateChange', {
      dirty: s.dirty,
      touched: s.touched,
      pristine: !s.dirty,
    });
}
function detail(
  host: SwatchesHost,
  reason: WarColorPickerChangeReason,
  previous: string | null,
  extra: object = {},
) {
  const s = S(host);
  const c = s.empty ? null : current(host);
  return {
    value: s.empty ? emptyOut(host) : hex(current(host)),
    previousValue: previous,
    formats: c
      ? {
          hex: serializeColor(c, 'hex'),
          rgb: serializeColor(c, 'rgb'),
          hsl: serializeColor(c, 'hsl'),
        }
      : null,
    reason,
    source: s.source ?? (rec(host).inputSource as string | undefined) ?? 'user',
    committed: true,
    ...extra,
  };
}
function clear(host: SwatchesHost): boolean {
  const s = S(host);
  if (!mutable(host, 'clear') || s.empty) return false;
  const previous = textValue(host);
  const before = snapshot(host);
  s.empty = true;
  s.committed = null;
  s.source = 'api';
  host.event('valueChange', detail(host, 'clear', previous));
  s.source = undefined;
  flags(host, before);
  if (cfg(host, 'required', false)) s.show = s.touched || s.show;
  host.requestUpdate();
  void host.updateComplete.then(() => {
    host.shadowRoot?.querySelector<HTMLElement>('.trigger .swatch')?.focus();
    live(host, 'Color cleared');
  });
  return true;
}
const liveRegion = new WeakMap<SwatchesHost, string>();
function live(host: SwatchesHost, text: string) {
  liveRegion.set(host, text);
  const region = host.shadowRoot?.querySelector('.state-live');
  if (region) region.textContent = text;
}
function targetOf(host: SwatchesHost): { color?: unknown; empty: boolean } {
  const reset = rec(host).resetValue;
  if (reset !== undefined && !isBlank(reset))
    return { color: reset, empty: false };
  const s = S(host);
  if (s.hasDefault) return { color: s.initialDefault, empty: false };
  return { empty: true };
}
function reset(
  host: SwatchesHost,
  reason: WarColorPickerChangeReason = 'reset',
): boolean {
  if (!mutable(host, 'reset')) return false;
  const t = targetOf(host);
  const s = S(host);
  s.reason = reason;
  if (t.empty) {
    const was = s.empty;
    if (!was) clear(host);
    s.reason = undefined;
    return !was;
  }
  const wasEmpty = s.empty;
  s.empty = false;
  s.source = 'api';
  (host as unknown as { setColor(c: unknown): void }).setColor(t.color);
  if (wasEmpty) {
    s.committed = current(host);
    host.event('valueChange', detail(host, reason, null));
  }
  s.source = undefined;
  s.reason = undefined;
  return true;
}
function setValue(
  host: SwatchesHost,
  value: unknown,
  options: { emit?: boolean } = {},
): void {
  if (!mutable(host, 'setValue')) return;
  const s = S(host);
  if (isBlank(value) || value === undefined) {
    const was = s.empty;
    s.empty = true;
    s.committed = null;
    if (options.emit && !was)
      host.event('valueChange', detail(host, 'api', null));
    host.requestUpdate();
    return;
  }
  const parsed = host.parseAny(value as string);
  if (!parsed)
    throw new TypeError(
      `WarColorPicker: invalid color value "${JSON.stringify(value)}"`,
    );
  const previous = textValue(host);
  s.empty = false;
  host.color = normalize(parsed);
  s.committed = current(host);
  if (options.emit) {
    s.source = 'api';
    host.event('valueChange', detail(host, 'api', previous));
    s.source = undefined;
  }
  host.requestUpdate();
}

/* ---------- DOM wiring after each update ---------- */
const sheets = new WeakSet<ShadowRoot>();
const CSS = `.state-clear{margin-inline-start:4px}.state-placeholder{margin-inline-start:4px}.state-error{display:block}.state-live{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%)}[data-empty] canvas{opacity:.35}`;
function after(host: SwatchesHost): void {
  const s = S(host);
  const root = host.shadowRoot;
  if (!s.inited) {
    s.inited = true;
    const dv = (host as unknown as { defaultValue: unknown }).defaultValue;
    const own = rec(host).value;
    const def = dv as { h?: number; s?: number; v?: number } | undefined;
    s.hasDefault =
      !!dv &&
      !(
        typeof dv === 'object' &&
        def?.h === 215 &&
        def?.s === 76 &&
        def?.v === 96
      );
    s.initialDefault = dv;
    s.controlled = own !== undefined;
    if (own !== undefined && s.hasDefault && cfg(host, 'devWarnings', true))
      console.warn(
        'WarColorPicker: both value and defaultValue were provided; value wins.',
      );
    s.empty =
      isBlank(own) || (own === undefined && rec(host).emptyStart === true);
    s.committed = s.empty ? null : current(host);
    s.baseline = textValue(host);
    if (rec(host).defaultValue !== undefined && isBlank(rec(host).defaultValue))
      s.empty = true;
  }
  if (!s.wired) {
    s.wired = true;
    host.addEventListener(
      'valueChange',
      (event) => {
        const d = (event as CustomEvent<Record<string, unknown>>).detail;
        if (d.reason !== undefined) return;
        const timing = rec(host).changeTiming;
        if (
          timing === 'close' &&
          (host as unknown as { isOpen: boolean }).isOpen
        ) {
          event.stopImmediatePropagation();
          s.pendingClose = true;
          return;
        }
        if (timing === 'live' && hex(current(host)) === s.lastEmit) {
          event.stopImmediatePropagation();
          return;
        }
        const before = snapshot(host);
        const previous = before.value;
        if (timing === 'live') s.lastEmit = hex(current(host));
        s.empty = false;
        s.committed = current(host);
        Object.assign(d, detail(host, s.reason ?? 'user', previous), {
          nativeEvent: undefined,
        });
        flags(host, before);
        host.requestUpdate();
      },
      { capture: true },
    );
    host.addEventListener('valueInput', () => {
      if (rec(host).changeTiming !== 'live') return;
      cancelAnimationFrame(s.frame ?? 0);
      s.frame = requestAnimationFrame(() => {
        const next = hex(current(host));
        if (next === s.lastEmit) return;
        const before = snapshot(host);
        s.lastEmit = next;
        s.empty = false;
        s.committed = current(host);
        host.event(
          'valueChange',
          detail(host, 'live', before.value, { committed: false }),
        );
        flags(host, before);
      });
    });
    const track = (name: string | undefined) => () => {
      rec(host).inputSource = name;
    };
    host.addEventListener('pointerdown', track('pointer'), { capture: true });
    host.addEventListener('keydown', track('keyboard'), { capture: true });
    for (const n of ['pointerup', 'pointercancel', 'keyup'])
      host.addEventListener(n, track(undefined));
    host.addEventListener('openChange', (event) => {
      const open = (event as CustomEvent<{ open: boolean }>).detail.open;
      if (open) {
        s.openBase = textValue(host);
        return;
      }
      if (!s.pendingClose) return;
      s.pendingClose = false;
      const before = snapshot(host);
      const next = hex(current(host));
      if (next === s.openBase) return;
      s.empty = false;
      s.committed = current(host);
      host.event('valueChange', detail(host, 'user', s.openBase ?? null));
      flags(host, before);
    });
    host.addEventListener('focusout', (event) => {
      const next = event.relatedTarget as Node | null;
      if (next && (host.contains(next) || host.shadowRoot?.contains(next)))
        return;
      if (s.touched) return;
      const before = snapshot(host);
      s.touched = true;
      if (cfg(host, 'required', false) && s.empty) s.show = true;
      flags(host, before);
      host.requestUpdate();
    });
    host.addEventListener('keydown', (event) => {
      const e = event;
      const t = e.composedPath()[0] as HTMLElement | undefined;
      if (
        cfg(host, 'clearable', false) &&
        (e.key === 'Delete' || e.key === 'Backspace') &&
        t?.classList.contains('swatch')
      ) {
        e.preventDefault();
        clear(host);
      }
    });
    if (typeof host.attachInternals === 'function') {
      try {
        s.internals = host.attachInternals();
      } catch {
        s.internals = undefined;
      }
    }
  }
  if (rec(host).value !== undefined) {
    const own = rec(host).value;
    if (cfg(host, 'devWarnings', true) && s.controlled === false && !s.warned) {
      s.warned = true;
      console.warn(
        'WarColorPicker: switched from uncontrolled to controlled; the value prop now wins.',
      );
    }
    s.controlled = true;
    if (isBlank(own)) s.empty = true;
    else if (s.empty && typeof own !== 'object') s.empty = false;
    else if (s.empty) s.empty = false;
  } else if (s.controlled === true) {
    s.controlled = false;
    if (cfg(host, 'devWarnings', true) && !s.warned) {
      s.warned = true;
      console.warn(
        'WarColorPicker: switched from controlled to uncontrolled; the last value is kept.',
      );
    }
  }
  if (!s.empty && rec(host).value !== undefined) s.committed = current(host);
  // form value and validity
  const name = host.getAttribute('name');
  const value = textValue(host);
  s.internals?.setFormValue(host.disabled || !name ? null : (value ?? ''));
  const v = validity(host);
  const anchor =
    root?.querySelector<HTMLElement>('.trigger .swatch') ?? undefined;
  try {
    s.internals?.setValidity(
      v.valid
        ? {}
        : { valueMissing: v.valueMissing, customError: v.customError },
      v.valid ? undefined : failing(host),
      anchor,
    );
  } catch {
    /* validity needs a flag; ignore in environments without full support */
  }
  if (!root) return;
  if (!sheets.has(root) && typeof CSSStyleSheet !== 'undefined') {
    try {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(CSS);
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
      sheets.add(root);
    } catch {
      /* constructable stylesheets unavailable */
    }
  }
  const trigger = root.querySelector<HTMLElement>('.trigger');
  const swatch = trigger?.querySelector<HTMLElement>('.swatch');
  const doc = host.ownerDocument;
  const ensure = (
    selector: string,
    make: () => HTMLElement,
    parent: Element | ShadowRoot,
  ) => {
    let el = parent.querySelector<HTMLElement>(selector);
    if (!el) parent.append((el = make()));
    return el;
  };
  if (swatch && trigger) {
    swatch.toggleAttribute('data-empty', s.empty);
    swatch.setAttribute(
      'aria-label',
      s.empty
        ? 'Color, no color selected'
        : `Color, ${hex(current(host)).toUpperCase()}`,
    );
    if (host.readonly) swatch.setAttribute('aria-readonly', 'true');
    else swatch.removeAttribute('aria-readonly');
    if (cfg(host, 'required', false))
      swatch.setAttribute('aria-required', 'true');
    else swatch.removeAttribute('aria-required');
    const place = trigger.querySelector<HTMLElement>('.state-placeholder');
    if (s.empty && rec(host).placeholder) {
      const el =
        place ??
        ensure(
          '.state-placeholder',
          () =>
            Object.assign(doc.createElement('span'), {
              className: 'state-placeholder',
            }),
          trigger,
        );
      el.textContent = String(rec(host).placeholder);
    } else place?.remove();
    const clearBtn = trigger.querySelector<HTMLElement>('.state-clear');
    if (cfg(host, 'clearable', false) && !s.empty) {
      const btn =
        clearBtn ??
        ensure(
          '.state-clear',
          () => {
            const b = doc.createElement('button');
            b.type = 'button';
            b.className = 'state-clear';
            b.textContent = '×';
            b.addEventListener('click', (e) => {
              e.stopPropagation();
              clear(host);
            });
            return b;
          },
          trigger,
        );
      btn.setAttribute('aria-label', cfg(host, 'clearLabel', 'Clear color'));
      btn.toggleAttribute('disabled', host.disabled || host.readonly);
    } else clearBtn?.remove();
    const err = failing(host);
    const showErr = Boolean(err) && (s.show || s.touched);
    swatch.toggleAttribute('aria-invalid', showErr);
    if (showErr) swatch.setAttribute('aria-invalid', 'true');
    const msg = root.querySelector<HTMLElement>('.state-error');
    if (showErr) {
      const el =
        msg ??
        ensure(
          '.state-error',
          () =>
            Object.assign(doc.createElement('span'), {
              className: 'state-error',
              id: 'state-error',
            }),
          root,
        );
      el.setAttribute('role', 'alert');
      el.textContent = err;
      swatch.setAttribute('aria-describedby', 'state-error');
    } else {
      msg?.remove();
      swatch.removeAttribute('aria-describedby');
    }
    swatch.toggleAttribute(
      'data-required',
      Boolean(cfg(host, 'required', false)),
    );
  }
  ensure(
    '.state-live',
    () => Object.assign(doc.createElement('span'), { className: 'state-live' }),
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
