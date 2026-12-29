/** Translation keys of descriptors, resolved by the host's `translateText`. */
import { getStaticRules, type EffectiveDescriptor } from './constraints.js';
import {
  formatText,
  getGridMessage,
  resolveGridLocale,
} from './grid-language.js';
import { computeChain } from './locale-bundles.js';
import { applyTranslation, getText } from './grid-language.js';
import { applyDraftLocale } from './draft-locale.js';
import { getRegion } from './binding.js';
import { getState } from './grid-state.js';
import type { WarPropertyText } from './language-types.js';
import { formatName } from './property-infer.js';
import type { WarPropertyDescriptor } from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** The translation of a key; `undefined` when there is none. */
export function getTranslation(
  host: WarPropertyGrid,
  key: string | undefined,
  path: readonly string[],
  descriptor: WarPropertyDescriptor,
  params: Readonly<Record<string, unknown>> = {},
): string | undefined {
  if (!key || !host.translateText) return undefined;
  try {
    const found: unknown = host.translateText(key, params, {
      path,
      descriptor,
      locale: host.locale,
    });
    // A promise is not text: translations are loaded beforehand.
    return typeof found === 'string' && found && found !== key
      ? found
      : undefined;
  } catch {
    return undefined;
  }
}

/** Translation, else the literal text; a missing key can be marked. */
function formatLiteral(
  host: WarPropertyGrid,
  key: string,
  found: string | undefined,
  literal: string,
): string {
  if (found) return found;
  return host.showMissingKeys ? `${literal} ⟨${key}⟩` : literal;
}

/** The text of a `{ key }`, a map by locale or a plain string. */
function parseText(
  host: WarPropertyGrid,
  path: readonly string[],
  descriptor: WarPropertyDescriptor,
  kind: 'label' | 'description' | 'category',
): string | undefined {
  const value = descriptor[kind];
  if (value === undefined) return undefined;
  const locale = resolveGridLocale(host, getPageLocale(host));
  const own = host.labelResolver?.({ path, kind, value, locale });
  if (own !== undefined) return own;
  if (typeof value === 'string') return value;
  if ('key' in value && typeof value.key === 'string') {
    const found = getTranslation(host, value.key, path, descriptor);
    if (found) return found;
    if (host.showMessageKeys) return value.key;
    const isKeyed = host.missingMessageStrategy === 'key';
    const message = getGridMessage(host, value.key, locale);
    return message === undefined
      ? isKeyed
        ? value.key
        : undefined
      : formatText(host, message, locale, {});
  }
  const map = value as Readonly<Record<string, string>>;
  const tag = computeChain(locale, host.fallbackLocales).find((one) =>
    Object.hasOwn(map, one),
  );
  return tag && map[tag];
}

const getPageLocale = (host: WarPropertyGrid): string =>
  (host as unknown as { getLocale(): string }).getLocale();

/** What names a category in every language. */
function getCategoryId(value: WarPropertyText): string {
  if (typeof value === 'string') return value;
  if ('key' in value && typeof value.key === 'string')
    return (value as { id?: string }).id ?? value.key;
  const map = value as Readonly<Record<string, string>>;
  return map['en'] ?? Object.values(map)[0] ?? '';
}

/** `options` with their texts, from `labelKey` or `enumLabels`. */
function getOptions(
  host: WarPropertyGrid,
  path: readonly string[],
  descriptor: WarPropertyDescriptor,
): WarPropertyDescriptor['options'] {
  const { options, enumLabels } = descriptor;
  return options?.map((option) => {
    const isObject = typeof option === 'object' && option !== null;
    const value = isObject ? option.value : option;
    const mapped = enumLabels?.[String(value)];
    const key = isObject ? option.labelKey : undefined;
    if (mapped === undefined && !key) return option;
    const plain = (isObject && option.label) || String(value);
    const label =
      mapped === undefined
        ? formatLiteral(
            host,
            key!,
            getTranslation(host, key, path, descriptor),
            plain,
          )
        : (parseText(host, path, { label: mapped }, 'label') ?? plain);
    return { ...(isObject ? option : {}), value, label };
  });
}

/** `labelKey` and `descriptionKey`, over the texts already there. */
function applyKeys(
  host: WarPropertyGrid,
  path: readonly string[],
  descriptor: WarPropertyDescriptor,
  out: Record<string, unknown>,
): void {
  const { labelKey, descriptionKey } = descriptor;
  const find = (key: string | undefined) =>
    getTranslation(host, key, path, descriptor);
  const name = formatName(path.at(-1)!);
  // A list names a property by its key when it has no label.
  const written = out['label'] as string | undefined;
  const literal = written && written !== path.at(-1) ? written : name;
  if (labelKey)
    out['label'] = formatLiteral(host, labelKey, find(labelKey), literal);
  if (descriptionKey)
    out['description'] = formatLiteral(
      host,
      descriptionKey,
      find(descriptionKey),
      (out['description'] as string | undefined) ?? '',
    );
}

/** The descriptor with its keys and maps turned into text. */
export function getLocalized(
  host: WarPropertyGrid,
  path: readonly string[],
  descriptor: WarPropertyDescriptor,
): EffectiveDescriptor {
  const { constraints, label, category } = descriptor;
  const isPlain =
    !host.translateText &&
    !host.labelResolver &&
    !descriptor.enumLabels &&
    [label, descriptor.description, category].every(
      (one) => typeof one !== 'object',
    );
  if (isPlain) return descriptor as EffectiveDescriptor;
  const find = (key: string | undefined, params?: Record<string, unknown>) =>
    getTranslation(host, key, path, descriptor, params);
  const name = formatName(path.at(-1)!);
  const out: Record<string, unknown> = { ...descriptor };
  for (const kind of ['label', 'description'] as const) {
    if (descriptor[kind] === undefined) continue;
    const text = parseText(host, path, descriptor, kind);
    if (text !== undefined) out[kind] = text;
    else if (kind === 'label') out[kind] = name;
    else delete out[kind];
  }
  if (category !== undefined) {
    out['category'] = getCategoryId(category);
    const text = parseText(host, path, descriptor, 'category');
    if (text !== out['category']) out['categoryText'] = text;
  }
  applyKeys(host, path, descriptor, out);
  if (descriptor.options) out['options'] = getOptions(host, path, descriptor);
  const rules = getStaticRules({ constraints });
  const message = find(rules?.messageKey, {
    label: out['label'] ?? label ?? name,
    min: rules?.min ?? descriptor.min,
    max: rules?.max ?? descriptor.max,
  });
  if (message) out['constraints'] = { ...rules, message };
  return out;
}

const RTL_SCRIPTS = /^(Arab|Hebr|Thaa|Nkoo|Adlm|Rohg|Syrc|Samr|Mand)$/;

const owned = new WeakSet<WarPropertyGrid>();
const told = new WeakMap<WarPropertyGrid, string>();
const directions = new WeakMap<WarPropertyGrid, 'ltr' | 'rtl'>();

/** The nearest `dir` around the grid, through shadow roots. */
function getInheritedDirection(host: Element): 'ltr' | 'rtl' | undefined {
  let node: Element | undefined = host;
  while (node) {
    const parent: Element | null = node.parentElement;
    node = parent ?? (node.getRootNode() as ShadowRoot).host;
    const dir = node?.getAttribute('dir')?.toLowerCase();
    if (dir === 'ltr' || dir === 'rtl') return dir;
    if (dir === 'auto')
      return getComputedStyle(node).direction === 'rtl' ? 'rtl' : 'ltr';
  }
  return undefined;
}

/** The direction the grid is drawn in. */
export function getResolvedDirection(host: WarPropertyGrid): 'ltr' | 'rtl' {
  return (
    directions.get(host) ??
    (getComputedStyle(host).direction === 'rtl' ? 'rtl' : 'ltr')
  );
}

/** The `dir` the grid writes on itself, or `undefined` to leave it. */
function computeDirection(host: WarPropertyGrid): 'ltr' | 'rtl' | undefined {
  const { locale, layoutDirection } = host;
  if (layoutDirection === 'ltr' || layoutDirection === 'rtl')
    return layoutDirection;
  const isAuto = layoutDirection === 'auto';
  // A `dir` the page set on the grid wins over its locale.
  if (!isAuto && host.hasAttribute('dir') && !owned.has(host)) return undefined;
  const inherited = isAuto ? getInheritedDirection(host) : undefined;
  if (inherited) return inherited;
  if (!locale && !isAuto) return undefined;
  // Not `resolveDirection` of the core: it would join the first download.
  const tag = new Intl.Locale(resolveGridLocale(host, 'en')).maximize();
  return RTL_SCRIPTS.test(tag.script ?? '') ? 'rtl' : 'ltr';
}

function emitNews(host: WarPropertyGrid, name: string, detail: object): void {
  queueMicrotask(() =>
    host.dispatchEvent(
      new CustomEvent(name, { detail, bubbles: true, composed: true }),
    ),
  );
}

/** Says a new locale once, and draws kept messages in it. */
function handleLocale(host: WarPropertyGrid): void {
  const locale = host.locale ?? '';
  const previous = told.get(host);
  told.set(host, locale);
  if (previous === undefined || previous === locale) return;
  emitNews(host, 'war-locale-change', {
    locale: host.locale,
    oldLocale: previous || undefined,
    newLocale: host.locale,
  });
  const next = resolveGridLocale(host, 'en');
  applyDraftLocale(host, previous || getPageLocale(host), next);
  const { drafts } = getState(host);
  for (const [id, draft] of drafts) {
    if (!draft.message) continue;
    const message = applyTranslation(host, draft.message, next);
    drafts.set(id, { ...draft, message });
  }
  getRegion(host).announce(
    getText(host, 'propertyGridLocaleChanged', next, {
      language:
        new Intl.DisplayNames(next, { type: 'language' }).of(next) ?? next,
    }),
  );
}

/** Keeps `dir` as `layoutDirection`, the page or the locale asks. */
export function applyDirection(host: WarPropertyGrid): void {
  handleLocale(host);
  const previous = directions.get(host);
  const dir = computeDirection(host);
  if (!dir) {
    directions.delete(host);
    if (owned.delete(host)) host.removeAttribute('dir');
  } else {
    owned.add(host);
    directions.set(host, dir);
    // Written only when it changes: the page watches `dir` and draws again.
    if (host.getAttribute('dir') !== dir) host.setAttribute('dir', dir);
  }
  if (previous && dir && previous !== dir)
    emitNews(host, 'war-direction-change', {
      direction: dir,
      oldDirection: previous,
    });
}
