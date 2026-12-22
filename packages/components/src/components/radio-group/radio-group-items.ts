import { closestAttribute } from '../../base/locale-watch.js';
import { fold, radioGroupOtherValue, formatMessage, normalizeDigits, pseudo, safeLocale, sortOptions } from './logic.js';
import type { WarRadioGroupOption } from './types.js';
import type { RadioGroupHost } from './radio-group-host.js';
import type { WarRadioGroup } from './war-radio-group.js';

/** Computes effectiveLocale for WarRadioGroup. @exception default-path */
export function effectiveLocale(host: RadioGroupHost): string | undefined {
  const base = safeLocale(
    host.locale || closestAttribute(host, 'lang') || undefined,
  );
  return host.numberingSystem
    ? safeLocale(`${base ?? 'en'}-u-nu-${host.numberingSystem}`)
    : base;
}

/** Executes text for WarRadioGroup. @exception default-path */
export function text(host: RadioGroupHost, key: Parameters<typeof formatMessage>[0], values: Record<string, string | number> = {},): string {
  const message = formatMessage(
    key,
    values,
    host.messages,
    host.effectiveLocale,
  );
  return host.pseudoLocale ? pseudo(message) : message;
}

/** Executes childOptions for WarRadioGroup. @exception default-path */
export function childOptions(host: RadioGroupHost): WarRadioGroupOption[] {
  const found = host.querySelectorAll(
    ':scope > option, :scope > label > input[type="radio"]',
  );
  return [...found].map((node) => {
    const source =
      node.tagName === 'INPUT' ? (node.parentElement as Element) : node;
    const text = source.textContent?.trim() ?? '';
    return {
      value: node.getAttribute('value') ?? text,
      label: node.getAttribute('label') ?? text,
      description: node.getAttribute('data-description') ?? undefined,
      disabled: node.hasAttribute('disabled'),
      group: node.getAttribute('data-group') ?? undefined,
    };
  });
}

/** Computes items for WarRadioGroup. @exception default-path */
export function items(host: RadioGroupHost): readonly WarRadioGroupOption[] {
  let list: readonly WarRadioGroupOption[] =
    host.options ?? host.childOptions();
  // Data may come from untyped sources; drop anything that is not an option.
  const raw: unknown = list;
  list = (Array.isArray(raw) ? (raw as unknown[]) : []).filter(
    (item): item is WarRadioGroupOption =>
      typeof (item as Partial<WarRadioGroupOption> | null)?.value ===
      'string',
  );
  if (host.preset === 'boolean' && !list.length) {
    list = [
      { value: 'true', label: host.text('yes') },
      { value: 'false', label: host.text('no') },
      ...(host.unknownOption
        ? [{ value: 'unknown', label: host.text('unknown') }]
        : []),
    ];
  }
  const parent = host.parent ? host.peer(host.parent)?.value : undefined;
  if (host.parent)
    list = list.filter(
      (item) => !item.when || item.when.includes(parent ?? ''),
    );
  list = sortOptions(list, host.sortBy, host.effectiveLocale, host.comparer);
  const extra: WarRadioGroupOption[] = [];
  if (host.allowOther)
    extra.push({ value: radioGroupOtherValue, label: host.text('other') });
  if (host.clearable && !host.required)
    extra.push({ value: '', label: host.noneLabel || host.text('none') });
  return extra.length ? [...list, ...extra] : list;
}

/** Computes visible for WarRadioGroup. @exception default-path */
export function visible(host: RadioGroupHost): readonly WarRadioGroupOption[] {
  const needle = fold(normalizeDigits(host.query || host.filter));
  let list = host.items;
  if (needle)
    list = list.filter(
      (item) =>
        item.value === host.value ||
        fold(normalizeDigits(item.label ?? item.value)).includes(needle),
    );
  if (host.maxItems > 0 && list.length > host.maxItems) {
    const head = list.slice(0, host.maxItems);
    const chosen = list.find((item) => item.value === host.value);
    return chosen && !head.includes(chosen) ? [...head, chosen] : head;
  }
  return list;
}

/** Executes isOff for WarRadioGroup. @exception default-path */
export function isOff(host: RadioGroupHost, item: WarRadioGroupOption): boolean {
  return (
    host.effectivelyDisabled ||
    Boolean(item.disabled) ||
    item.availability === 0
  );
}

/** Computes selected for WarRadioGroup. @exception default-path */
export function selected(host: RadioGroupHost): WarRadioGroupOption | undefined {
  return host.items.find((item) => item.value === host.value);
}

/** Executes labelOf for WarRadioGroup. @exception default-path */
export function labelOf(host: RadioGroupHost, item: WarRadioGroupOption | undefined): string {
  const label = item ? (item.label ?? item.value) : '';
  return host.pseudoLocale ? pseudo(label) : label;
}

/** Executes peer for WarRadioGroup. */
export function peer(host: RadioGroupHost, id: string): WarRadioGroup | undefined {
  const root = host.getRootNode() as Document | ShadowRoot;
  return (root.getElementById?.(id) as WarRadioGroup | null) ?? undefined;
}

/** Executes followLinks for WarRadioGroup. */
export function followLinks(host: RadioGroupHost): void {
  host.requestUpdate();
  if (
    host.parent &&
    host.value &&
    !host.items.some((item) => item.value === host.value)
  )
    host.commit('', 'rule');
}

/** Computes dirty for WarRadioGroup. @exception default-path */
export function dirty(host: RadioGroupHost): boolean {
  return host.value !== host.defaultValue;
}

/** Computes touched for WarRadioGroup. @exception default-path */
export function touched(host: RadioGroupHost): boolean {
  return host.isTouched;
}

/** Computes booleanValue for WarRadioGroup. */
export function booleanValue(host: RadioGroupHost): boolean | undefined {
  if (host.value === 'true') return true;
  return host.value === 'false' ? false : undefined;
}

/** Computes valueAsNumber for WarRadioGroup. */
export function valueAsNumber(host: RadioGroupHost): number | undefined {
  const number = Number(normalizeDigits(host.value));
  return host.value && Number.isFinite(number) ? number : undefined;
}

/** Computes errors for WarRadioGroup. @exception default-path */
export function errors(host: RadioGroupHost): readonly string[] {
  if (host.effectivelyDisabled) return [];
  const list: string[] = [];
  if (host.required && !host.value) list.push(host.text('required'));
  if (host.value === radioGroupOtherValue && !host.otherText.trim())
    list.push(host.text('otherRequired'));
  if (
    host.exclusive &&
    host.value &&
    host.peer(host.exclusive)?.value === host.value
  )
    list.push(host.text('conflict'));
  for (const rule of host.validators ?? []) {
    const message = rule(host.value);
    if (message) list.push(message);
  }
  if (host.asyncError) list.push(host.asyncError);
  if (host.error) list.push(host.error);
  return list;
}

/** Computes warnings for WarRadioGroup. @exception default-path */
export function warnings(host: RadioGroupHost): readonly string[] {
  return [host.warn?.(host.value), host.selected?.warning].filter(
    (message): message is string => Boolean(message),
  );
}

/** Executes runAsyncValidator for WarRadioGroup. */
export async function runAsyncValidator(host: RadioGroupHost): Promise<void> {
  const value = host.value;
  host.asyncError = '';
  if (!host.asyncValidator) return;
  const message = await host.asyncValidator(value).catch((error: unknown) => {
    host.emit('error', { source: 'validator', error });
    return '';
  });
  if (value === host.value) host.asyncError = message;
}

/** Executes focusFirstError for WarRadioGroup. */
export function focusFirstError(host: RadioGroupHost): boolean {
  host.submitted = true;
  host.requestUpdate();
  if (!host.errors.length) return false;
  host.focus();
  return true;
}
