import type { WarColorPicker } from './war-color-picker.js';
import { renderToStaticPreview } from './static-preview.js';
import {
  contrastRatio,
  formatColor,
  meetsContrast,
  tryParseColor,
  type ColorFormat,
} from './color-utils.js';
import { serializeColor } from './color.js';

/* ---- WarForm validators (F11) ---- */
export interface ValidationResult {
  valid: boolean;
  code?: string;
  message?: string;
}
export type Validator = (value: string | null | undefined) => ValidationResult;
export const validationMessages: Record<string, string> = {
  required: 'A color is required.',
  invalid: 'Enter a valid color.',
  inPalette: 'Choose a color from the palette.',
  noAlpha: 'Transparent colors are not allowed.',
  minContrast: 'The color does not have enough contrast.',
};
const ok: ValidationResult = { valid: true };
const bad = (
  code: string,
  messages?: Record<string, string>,
): ValidationResult => ({
  valid: false,
  code,
  message: (messages ?? validationMessages)[code] ?? validationMessages[code],
});
export const validators = {
  required:
    (messages?: Record<string, string>): Validator =>
    (v) =>
      v === null || v === undefined || v === ''
        ? bad('required', messages)
        : ok,
  inPalette: (
    palette: readonly string[],
    messages?: Record<string, string>,
  ): Validator => {
    const set = new Set(palette.map((p) => serializeColorSafe(p)));
    return (v) =>
      !v || set.has(serializeColorSafe(v)) ? ok : bad('inPalette', messages);
  },
  noAlpha:
    (messages?: Record<string, string>): Validator =>
    (v) => {
      const r = v ? tryParseColor(v) : undefined;
      return r?.ok && r.color.a < 1 ? bad('noAlpha', messages) : ok;
    },
  minContrast:
    (
      against: string,
      level: 'AA' | 'AAA' = 'AA',
      messages?: Record<string, string>,
    ): Validator =>
    (v) => {
      const r = v ? tryParseColor(v) : undefined;
      return r?.ok && !meetsContrast(contrastRatio(r.color, against), level)
        ? bad('minContrast', messages)
        : ok;
    },
};
function serializeColorSafe(text: string): string {
  const r = tryParseColor(text);
  return r.ok ? serializeColor(r.color, 'hex') : text;
}
/** Runs validators in order and stops at the first failure. */
export const composeValidators =
  (...list: Validator[]): Validator =>
  (v) => {
    const r = tryParseColor(v ?? '');
    if (v && !r.ok) return bad('invalid');
    for (const fn of list) {
      const out = fn(v);
      if (!out.valid) return out;
    }
    return ok;
  };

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

/* ---- design tokens (F17 / F18) ---- */
export interface TokenSwatch {
  path: string;
  group: string;
  name: string;
  value: string;
  ref?: string;
}
export interface TokenLoad {
  swatches: TokenSwatch[];
  groups: Record<string, TokenSwatch[]>;
  ignored: string[];
}
type Node = Record<string, unknown>;
const isToken = (n: unknown): n is Node =>
  !!n && typeof n === 'object' && '$value' in n;
/** Loads a DTCG document: $value/$type, group types, and recursive {alias} references. */
export function loadTokens(
  doc: Node,
  notice: (m: string) => void = () => undefined,
): TokenLoad {
  const flat = new Map<string, { value: unknown; type?: string }>();
  const walk = (node: Node, path: string[], type?: string) => {
    const t = typeof node.$type === 'string' ? node.$type : type;
    for (const [k, v] of Object.entries(node)) {
      if (k.startsWith('$')) continue;
      if (isToken(v))
        flat.set([...path, k].join('.'), {
          value: v.$value,
          type: typeof v.$type === 'string' ? v.$type : t,
        });
      else if (v && typeof v === 'object') walk(v as Node, [...path, k], t);
    }
  };
  walk(doc, []);
  const resolveAlias = (
    value: unknown,
    seen: string[] = [],
  ): string | undefined => {
    if (typeof value !== 'string') return undefined;
    const m = /^\{([^}]+)\}$/.exec(value.trim());
    if (!m) return value;
    const key = m[1]!;
    if (seen.includes(key)) return undefined;
    return resolveAlias(flat.get(key)?.value, [...seen, key]);
  };
  const swatches: TokenSwatch[] = [];
  const ignored: string[] = [];
  for (const [path, tok] of flat) {
    const direct =
      typeof tok.value === 'string' && /^\{/.test(tok.value)
        ? tok.value
        : undefined;
    const value = resolveAlias(tok.value);
    const isColor =
      tok.type === 'color' || (value !== undefined && tryParseColor(value).ok);
    if (!isColor || !value || !tryParseColor(value).ok) {
      ignored.push(path);
      notice(`Ignored non-color token ${path}.`);
      continue;
    }
    const parts = path.split('.');
    swatches.push({
      path,
      group: parts.length > 1 ? parts[0]! : 'default',
      name: parts[parts.length - 1]!,
      value,
      ref: direct ? direct.slice(1, -1) : undefined,
    });
  }
  const groups: Record<string, TokenSwatch[]> = {};
  for (const s of swatches) (groups[s.group] ??= []).push(s);
  return { swatches, groups, ignored };
}
/** Valid CSS identifier fragment: lower case, hyphen separated, never empty or digit-first. */
export function sanitizeIdentifier(input: string): string {
  const s = input
    .normalize('NFKD')
    .replace(/[^\w-]+/g, '-')
    .replace(/_+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
  return /^\d/.test(s) ? `c-${s}` : s || 'color';
}
export type TokenExportFormat = 'css' | 'dtcg' | 'json' | 'scss';
export function exportTokens(
  swatches: readonly TokenSwatch[],
  format: TokenExportFormat,
  options: { prefix?: string; space?: ColorFormat } = {},
): string {
  const prefix = sanitizeIdentifier(options.prefix ?? 'color');
  const val = (s: TokenSwatch) => {
    const r = tryParseColor(s.value);
    return formatColor(
      r.ok ? r.color : { h: 0, s: 0, v: 0 },
      options.space ?? 'hex',
    );
  };
  const id = (s: TokenSwatch) =>
    `${prefix}-${sanitizeIdentifier(s.path.replace(/\./g, '-'))}`;
  if (format === 'css')
    return `:root {\n${swatches.map((s) => `  --${id(s)}: ${val(s)};`).join('\n')}\n}`;
  if (format === 'scss')
    return swatches.map((s) => `$${id(s)}: ${val(s)};`).join('\n');
  if (format === 'json')
    return JSON.stringify(
      Object.fromEntries(swatches.map((s) => [id(s), val(s)])),
      null,
      2,
    );
  const root: Node = {};
  for (const s of swatches) {
    let cur = root;
    const parts = s.path.split('.');
    for (const p of parts.slice(0, -1)) cur = (cur[p] ??= {}) as Node;
    cur[parts[parts.length - 1]!] = { $type: 'color', $value: val(s) };
  }
  return JSON.stringify(root, null, 2);
}
export function toCssVariables(
  swatches: readonly TokenSwatch[],
  prefix?: string,
): string {
  return exportTokens(swatches, 'css', { prefix });
}

/* ---- declarative shadow DOM and entry points (F20 / F21) ---- */
export function renderDeclarativeShadowDom(value: string): string {
  const preview = renderToStaticPreview({ value });
  return `<war-color-picker data-value="${value.replace(/"/g, '&quot;')}"><template shadowrootmode="open">${preview}<slot></slot></template></war-color-picker>`;
}
export interface EntryPoint {
  name: string;
  imports: string;
  budgetGzip: number;
  includesUi: boolean;
}
export const ENTRY_POINTS: readonly EntryPoint[] = [
  {
    name: 'color utilities',
    imports: 'color-utils',
    budgetGzip: 6500,
    includesUi: false,
  },
  {
    name: 'static renderer',
    imports: 'static-preview',
    budgetGzip: 2500,
    includesUi: false,
  },
  {
    name: 'full picker',
    imports: 'war-color-picker',
    budgetGzip: 15815,
    includesUi: true,
  },
];
/** Dynamic import with retry; resolves the loaded module or rejects after the attempts. */
export async function loadColorPicker<T>(
  importer: () => Promise<T>,
  options: { retries?: number; delayMs?: number } = {},
): Promise<T> {
  const retries = options.retries ?? 2;
  let last: unknown;
  for (let i = 0; i <= retries; i++) {
    try {
      return await importer();
    } catch (error) {
      last = error;
      if (i < retries)
        await new Promise((r) => setTimeout(r, options.delayMs ?? 50));
    }
  }
  throw last instanceof Error
    ? last
    : new Error('Failed to load the color picker');
}
