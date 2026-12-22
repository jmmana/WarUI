import type { SwatchesHost } from './features.js';
import { type State, rec, cfg, isBlank, current, textValue, hex } from './war-color-picker-state-internals.js';
import { validity, failing } from './war-color-picker-state-validity.js';
import { clear } from './war-color-picker-state-actions.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';

export /* ---------- DOM wiring after each update ---------- */
const sheets = new WeakSet<ShadowRoot>();

const CSS = `.state-clear{margin-inline-start:4px}.state-placeholder{margin-inline-start:4px}.state-error{display:block}.state-live{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%)}[data-empty] canvas{opacity:.35}`;

/** Finds a child by selector or creates and appends it. */
export function ensureElement(
  selector: string,
  make: () => HTMLElement,
  parent: Element | ShadowRoot,
): HTMLElement {
  let el = parent.querySelector<HTMLElement>(selector);
  if (!el) parent.append((el = make()));
  return el;
}


/** Tracks switches between controlled and uncontrolled use. */
export function syncControlled(host: SwatchesHost, s: State): void {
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
}


/** Pushes the form value and validity to the element internals. */
export function syncFormState(host: SwatchesHost, s: State, root: ShadowRoot | null): void {
  // form value and validity
  const name = host.getAttribute('name');
  const value = textValue(host);
  setInternalsFormValue(s.internals, host.disabled || !name ? null : (value ?? ''));
  const v = validity(host);
  const anchor =
    root?.querySelector<HTMLElement>('.trigger .swatch') ?? undefined;
  try {
    setInternalsValidity(
      s.internals,
      v.valid
        ? {}
        : { valueMissing: v.valueMissing, customError: v.customError },
      v.valid ? undefined : failing(host),
      anchor,
    );
  } catch {
    /* validity needs a flag; ignore in environments without full support */
  }
}


/** Adopts the state stylesheet once per shadow root. */
export function adoptStateStyles(root: ShadowRoot): void {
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
}


/** Shows or removes the placeholder text of an empty picker. */
function syncPlaceholder(host: SwatchesHost, s: State, trigger: HTMLElement): void {
  const doc = host.ownerDocument;
  const place = trigger.querySelector<HTMLElement>('.state-placeholder');
  if (s.empty && rec(host).placeholder) {
    const el =
      place ??
      ensureElement(
        '.state-placeholder',
        () =>
          Object.assign(doc.createElement('span'), {
            className: 'state-placeholder',
          }),
        trigger,
      );
    el.textContent = String(rec(host).placeholder);
  } else place?.remove();
}


/** Shows or removes the clear button. */
function syncClearButton(host: SwatchesHost, s: State, trigger: HTMLElement): void {
  const doc = host.ownerDocument;
  const clearBtn = trigger.querySelector<HTMLElement>('.state-clear');
  if (cfg(host, 'clearable', false) && !s.empty) {
    const btn =
      clearBtn ??
      ensureElement(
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
}


/** Shows or removes the validation message and links it to the swatch. */
function syncErrorMessage(
  host: SwatchesHost,
  s: State,
  root: ShadowRoot,
  swatch: HTMLElement,
): void {
  const doc = host.ownerDocument;
  const err = failing(host);
  const showErr = Boolean(err) && (s.show || s.touched);
  swatch.toggleAttribute('aria-invalid', showErr);
  if (showErr) swatch.setAttribute('aria-invalid', 'true');
  const msg = root.querySelector<HTMLElement>('.state-error');
  if (showErr) {
    const el =
      msg ??
      ensureElement(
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
}


/** Reflects the empty, readonly and required state on the swatch. */
export function syncSwatchState(
  host: SwatchesHost,
  s: State,
  root: ShadowRoot,
  trigger: HTMLElement,
  swatch: HTMLElement,
): void {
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
  syncPlaceholder(host, s, trigger);
  syncClearButton(host, s, trigger);
  syncErrorMessage(host, s, root, swatch);
  swatch.toggleAttribute(
    'data-required',
    Boolean(cfg(host, 'required', false)),
  );
}
