/** Translation keys of descriptors, resolved by the host's `translateText`. */
import { getStaticRules } from './constraints.js';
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
function formatText(
  host: WarPropertyGrid,
  key: string,
  found: string | undefined,
  literal: string,
): string {
  if (found) return found;
  return host.showMissingKeys ? `${literal} ⟨${key}⟩` : literal;
}

/** The descriptor with its keys turned into text. */
export function getLocalized(
  host: WarPropertyGrid,
  path: readonly string[],
  descriptor: WarPropertyDescriptor,
): WarPropertyDescriptor {
  if (!host.translateText) return descriptor;
  const { labelKey, descriptionKey, options, constraints, label } = descriptor;
  const find = (key: string | undefined, params?: Record<string, unknown>) =>
    getTranslation(host, key, path, descriptor, params);
  const name = formatName(path.at(-1)!);
  const out: Record<string, unknown> = { ...descriptor };
  // A list names a property by its key when it has no label.
  const literal = label && label !== path.at(-1) ? label : name;
  if (labelKey)
    out['label'] = formatText(host, labelKey, find(labelKey), literal);
  if (descriptionKey)
    out['description'] = formatText(
      host,
      descriptionKey,
      find(descriptionKey),
      descriptor.description ?? '',
    );
  if (options)
    out['options'] = options.map((option) => {
      if (typeof option !== 'object' || option === null || !option.labelKey)
        return option;
      const plain = option.label ?? String(option.value);
      const found = find(option.labelKey);
      return {
        ...option,
        label: formatText(host, option.labelKey, found, plain),
      };
    });
  const rules = getStaticRules({ constraints });
  const message = find(rules?.messageKey, {
    label: out['label'] ?? label ?? name,
    min: rules?.min ?? descriptor.min,
    max: rules?.max ?? descriptor.max,
  });
  if (message) out['constraints'] = { ...rules, message };
  return out;
}

const RTL = /^(ar|arc|ckb|dv|fa|he|ks|ps|sd|ug|ur|yi)\b/i;

const owned = new WeakSet<WarPropertyGrid>();
const told = new WeakMap<WarPropertyGrid, string>();

/** With `locale`, the direction follows it unless the page set `dir`. */
export function applyDirection(host: WarPropertyGrid): void {
  const { locale } = host;
  const previous = told.get(host);
  told.set(host, locale ?? '');
  if (previous !== undefined && previous !== (locale ?? ''))
    queueMicrotask(() =>
      host.dispatchEvent(
        new CustomEvent('war-locale-change', {
          detail: { locale },
          bubbles: true,
          composed: true,
        }),
      ),
    );
  if (!locale) {
    if (owned.delete(host)) host.removeAttribute('dir');
    return;
  }
  if (host.hasAttribute('dir') && !owned.has(host)) return;
  owned.add(host);
  const dir = RTL.test(locale) ? 'rtl' : 'ltr';
  // Written only when it changes: the page watches `dir` and draws again.
  if (host.getAttribute('dir') !== dir) host.setAttribute('dir', dir);
}
