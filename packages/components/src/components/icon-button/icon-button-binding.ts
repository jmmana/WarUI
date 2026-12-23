import { WarIconButton } from './war-icon-button.js';

/** Plain data a framework wrapper exchanges with the element. */
export interface IconButtonModel {
  label: string;
  icon?: string;
  toggle?: boolean;
  active?: boolean;
  disabled?: boolean;
  loading?: boolean;
  locale?: string;
}

export const BOOLEANS = ['toggle', 'active', 'disabled', 'loading'] as const;

/** Applies a model to the element as properties (the only way wrappers write). */
export function applyIconButtonModel(
  el: WarIconButton,
  model: Partial<IconButtonModel>,
): void {
  const target = el as unknown as Record<string, unknown>;
  for (const [key, value] of Object.entries(model))
    if (value !== undefined && target[key] !== value) target[key] = value;
}

/** Reads the model back from the element. */
export function readIconButtonModel(el: WarIconButton): IconButtonModel {
  const out: IconButtonModel = {
    label: String(el.label ?? ''),
    icon: String(el.icon ?? ''),
  };
  for (const key of BOOLEANS) out[key] = Boolean(el[key]);
  if (el.locale) out.locale = String(el.locale);
  return out;
}

/** F01: creates a button without a build step; attributes become properties. */
export function createIconButton(
  doc: Document,
  model: IconButtonModel,
): WarIconButton {
  const el = doc.createElement('war-icon-button') as WarIconButton;
  el.setAttribute('label', model.label);
  if (model.icon) el.setAttribute('icon', model.icon);
  for (const key of BOOLEANS) if (model[key]) el.setAttribute(key, '');
  return el;
}

/** Handlers shared by every framework adapter. */
export interface IconButtonBindingOptions {
  /** Called when the user changes `active` (controlled mode wires this to state). */
  onChange?: (active: boolean) => void;
  onClick?: (event: CustomEvent<{ type: string }>) => void;
  /** Controlled value; undefined leaves the element uncontrolled. */
  value?: boolean;
}

/** F02-F05: a two-way binding with a loop guard, used by React, Angular, Vue and Blazor. */
export interface IconButtonBinding {
  set(model: Partial<IconButtonModel>): void;
  get(): IconButtonModel;
  destroy(): void;
  readonly updates: number;
}

export function bindIconButton(
  el: WarIconButton,
  options: IconButtonBindingOptions = {},
): IconButtonBinding {
  let writing = false;
  let updates = 0;
  const toggle = (e: Event): void => {
    if (writing) return;
    const active = (e as CustomEvent<{ active: boolean }>).detail.active;
    if (options.value !== undefined && options.value !== active) {
      writing = true;
      el.active = options.value;
      writing = false;
      options.onChange?.(active);
      return;
    }
    options.onChange?.(active);
  };
  const click = (e: Event): void =>
    options.onClick?.(e as CustomEvent<{ type: string }>);
  el.addEventListener('war-icon-button-toggle', toggle);
  el.addEventListener('war-icon-button-click', click);
  if (options.value !== undefined) el.active = options.value;
  return {
    set(model) {
      writing = true;
      applyIconButtonModel(el, model);
      writing = false;
      updates += 1;
    },
    get: () => readIconButtonModel(el),
    destroy() {
      el.removeEventListener('war-icon-button-toggle', toggle);
      el.removeEventListener('war-icon-button-click', click);
    },
    get updates() {
      return updates;
    },
  };
}

/** F06: form state around a button: initial value, dirty flag, external reset. */
export interface IconButtonFormField {
  readonly value: boolean;
  readonly dirty: boolean;
  setExternal(value: boolean): void;
  reset(): void;
  destroy(): void;
}

export function createIconButtonField(
  el: WarIconButton,
  initial = false,
  onChange?: (value: boolean, dirty: boolean) => void,
): IconButtonFormField {
  let value = initial;
  let pristine = initial;
  el.active = initial;
  const binding = bindIconButton(el, {
    onChange(active) {
      value = active;
      onChange?.(value, value !== pristine);
    },
  });
  return {
    get value() {
      return value;
    },
    get dirty() {
      return value !== pristine;
    },
    setExternal(next) {
      value = next;
      pristine = next;
      binding.set({ active: next });
    },
    reset() {
      value = pristine;
      binding.set({ active: pristine });
    },
    destroy: () => binding.destroy(),
  };
}

export function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

/** F07: the markup a server renders; it matches what the client upgrades. */
export function renderIconButtonHtml(model: IconButtonModel): string {
  const attrs = [`label="${escapeHtml(model.label)}"`];
  if (model.icon) attrs.push(`icon="${escapeHtml(model.icon)}"`);
  if (model.locale) attrs.push(`locale="${escapeHtml(model.locale)}"`);
  for (const key of BOOLEANS) if (model[key]) attrs.push(key);
  return `<war-icon-button ${attrs.join(' ')}></war-icon-button>`;
}

/** F07: true when the client element still matches the server markup. */
export function iconButtonHydrationMatches(
  el: WarIconButton,
  html: string,
): boolean {
  const template = el.ownerDocument.createElement('template');
  template.innerHTML = html;
  const server = template.content.firstElementChild;
  if (!server) return false;
  const names = new Set([
    ...server.getAttributeNames(),
    ...BOOLEANS.filter((k) => el[k]),
  ]);
  const model = readIconButtonModel(el) as unknown as Record<string, unknown>;
  for (const name of names) {
    if (!(name in model)) continue;
    const serverValue = server.getAttribute(name);
    const clientValue = model[name];
    if (typeof clientValue === 'boolean') {
      if ((serverValue !== null) !== clientValue) return false;
    } else if (
      (serverValue ?? '') !==
      (typeof clientValue === 'string' ? clientValue : '')
    )
      return false;
  }
  return true;
}
