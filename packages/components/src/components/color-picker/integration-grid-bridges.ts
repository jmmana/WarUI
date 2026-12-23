import { type ColorFormat, tryParseColor, formatColor } from './color-utils.js';
import { serializeColor } from './color.js';
import type { WarColorPicker } from './war-color-picker.js';
import type { Validator } from './integration-validators.js';

/* ---- grid bridges (F14 - F16) ---- */
export interface RendererParams {
  format?: ColorFormat;
  showLabel?: boolean;
  showContrastText?: boolean;
  emptyText?: string;
  shape?: 'square' | 'circle';
}

const swatchClass = 'war-color-cell';

/** Plain DOM, safe to recycle: one swatch node, no listeners, no picker instance. */
export function createCellRendererBridge(params: RendererParams = {}) {
  return {
    render(value: unknown, host?: HTMLElement): HTMLElement {
      const doc = host?.ownerDocument ?? document;
      const root = host ?? doc.createElement('span');
      root.replaceChildren();
      root.className = swatchClass;
      root.removeAttribute('data-invalid');
      const text = typeof value === 'string' ? value : '';
      if (!text) {
        root.textContent = params.emptyText ?? '';
        return root;
      }
      const r = tryParseColor(text);
      if (!r.ok) {
        root.setAttribute('data-invalid', '');
        root.setAttribute('role', 'img');
        root.setAttribute('aria-label', `Invalid color ${text}`);
        root.textContent = '!';
        return root;
      }
      root.dataset.shape = params.shape ?? 'square';
      root.dataset.color = serializeColor(r.color, 'hex');
      if (params.showLabel !== false)
        root.textContent = formatColor(r.color, params.format ?? 'hex');
      return root;
    },
    refresh(value: unknown, host: HTMLElement): HTMLElement {
      return this.render(value, host);
    },
    destroy(host: HTMLElement): void {
      host.replaceChildren();
    },
  };
}

export const warColorCellRenderer = createCellRendererBridge;


export interface EditorParams {
  popup?: boolean;
  format?: ColorFormat;
  validate?: Validator;
  charPress?: string;
}

export interface EditorContract {
  mount(container: HTMLElement, value: string): void;
  getValue(): string;
  focus(): void;
  isPopup(): boolean;
  isCancelAfterEnd(): boolean;
  afterGuiAttached(): void;
  destroy(): void;
}

/** Neutral editor contract: call order is mount, afterGuiAttached, focus, getValue, isCancelAfterEnd, destroy. */
export function createCellEditorBridge(
  params: EditorParams = {},
  log: (call: string) => void = () => undefined,
): EditorContract {
  let el: WarColorPicker | undefined;
  let invalid = false;
  const start = params.charPress;
  return {
    mount(container, value) {
      log('mount');
      el = container.ownerDocument.createElement(
        'war-color-picker',
      ) as WarColorPicker;
      el.displayMode = 'inline';
      el.defaultValue = start && !value ? start : value;
      container.append(el);
    },
    afterGuiAttached() {
      log('afterGuiAttached');
    },
    focus() {
      log('focus');
      el?.shadowRoot
        ?.querySelector<HTMLElement>('[role="slider"], input')
        ?.focus();
    },
    getValue() {
      log('getValue');
      const raw = el?.currentValue ?? '';
      const r = tryParseColor(raw);
      invalid =
        !r.ok || (params.validate ? !params.validate(raw).valid : false);
      return r.ok ? formatColor(r.color, params.format ?? 'hex') : raw;
    },
    isCancelAfterEnd() {
      log('isCancelAfterEnd');
      return invalid;
    },
    isPopup: () => params.popup === true,
    destroy() {
      log('destroy');
      el?.remove();
      el = undefined;
    },
  };
}

export const warColorCellEditor = createCellEditorBridge;
