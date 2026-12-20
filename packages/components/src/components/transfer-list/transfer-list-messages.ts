import { transferBuiltinLoaders, transferLocaleChain, transferLocaleLoaded, transferLocalePack, transferPseudo, transferRegisterLocale } from './transfer-i18n.js';
import type { TransferMessageBundle } from './transfer-i18n.js';
import { handleFire } from './transfer-list-events.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { transferFormat, transferListMessages } from './transfer-messages.js';

/** Executes normalizeOptions for WarTransferList. */
export function handleNormalizeOptions(host: TransferListHost) {
  return {
    fieldNames: host.fieldNames,
    getItemKey: host.getItemKey,
    getItemLabel: host.getItemLabel,
    isItemDisabled: host.isItemDisabled,
    isItemLocked: host.isItemLocked,
    keyEquality: host.keyEquality,
  };
}

/** Computes loc for WarTransferList. */
export function getLoc(host: TransferListHost): string | undefined {
  return host.locale ?? (host.lang || undefined);
}

/** Executes nf for WarTransferList. */
export function handleNf(host: TransferListHost, n: number): string {
  const internals = getTransferListInternals(host);
  const loc = getLoc(host);
  const tag =
    loc && host.numberingSystem ? `${loc}-u-nu-${host.numberingSystem}` : loc;
  const opts: Intl.NumberFormatOptions = {
    ...(host.compactCounts ? { notation: 'compact' } : {}),
    ...host.numberFormatOptions,
  };
  const id = `${tag ?? ''}|${JSON.stringify(opts)}`;
  let nf = internals.nfCache.get(id);
  if (!nf) {
    try {
      nf = new Intl.NumberFormat(tag, opts);
    } catch {
      nf = new Intl.NumberFormat(undefined, opts);
    }
    internals.nfCache.set(id, nf);
  }
  return nf.format(n);
}

/** Executes lookup for WarTransferList. */
export function handleLookup(host: TransferListHost, key: string): { text: string; from: string } | undefined {
  const loc = getLoc(host);
  const ov = host.messageOverrides;
  const primary = loc ? ov?.[loc]?.[key] : undefined;
  if (primary !== undefined) return { text: primary, from: loc ?? 'en' };
  const own = host.messages?.[key];
  if (own !== undefined) return { text: own, from: loc ?? 'en' };
  const global = ov?.['*']?.[key];
  if (global !== undefined) return { text: global, from: loc ?? 'en' };
  for (const l of transferLocaleChain(loc, host.fallbackLocales)) {
    const hit = transferLocalePack(l)?.[key];
    if (hit !== undefined) return { text: hit, from: l };
  }
  const base = transferListMessages[key];
  return base === undefined ? undefined : { text: base, from: 'en' };
}

/** Executes t for WarTransferList. */
export function handleT(host: TransferListHost, key: string, values: Record<string, string | number> = {}): string {
  const internals = getTransferListInternals(host);
  if (host.showMessageKeys) return `⟦${key}⟧`;
  const hit = handleLookup(host, key);
  const loc = getLoc(host);
  if (!hit) {
    host.onMissingMessage?.(key, loc);
    handleFire(host, 'missingmessage', '__none', { key, locale: loc });
    return key;
  }
  let text = hit.text;
  const pseudo = loc?.toLowerCase().startsWith('qps');
  if (
    loc &&
    !pseudo &&
    hit.from.split('-')[0] !== loc.split('-')[0] &&
    loc.split('-')[0] !== 'en'
  ) {
    if (!internals.fallbacks.has(key))
      internals.fallbacks.set(key, { key, requested: loc, from: hit.from });
    if (host.showFallbackOverlay) text = `${text} [${hit.from}]`;
  }
  if (pseudo) text = transferPseudo(text, host.pseudoOptions?.expansion);
  return transferFormat(text, values, loc, {
    number: (n) => handleNf(host, n),
    plural: host.pluralRules
      ? (n) => host.pluralRules?.(n, loc) ?? 'other'
      : undefined,
  });
}

/** Executes getMessageKeys for WarTransferList. */
export function getMessageKeys(): string[] {
  return Object.keys(transferListMessages);
}

/** Executes resolveMessage for WarTransferList. */
export function resolveMessage(host: TransferListHost, key: string): string | undefined {
  const hit = handleLookup(host, key);
  if (!hit) host.onMissingMessage?.(key, getLoc(host));
  return hit?.text;
}

/** Executes formatMessage for WarTransferList. */
export function formatMessage(host: TransferListHost, keyOrPattern: string, values: Record<string, string | number> = {},): string {
  if (handleLookup(host, keyOrPattern)) return handleT(host, keyOrPattern, values);
  const loc = getLoc(host);
  return transferFormat(keyOrPattern, values, loc, {
    number: (n) => handleNf(host, n),
    plural: host.pluralRules
      ? (n) => host.pluralRules?.(n, loc) ?? 'other'
      : undefined,
  });
}

/** Executes getFallbackReport for WarTransferList. */
export function getFallbackReport(host: TransferListHost): Array<{ key: string; requested: string; from: string }> {
  const internals = getTransferListInternals(host);
  return [...internals.fallbacks.values()];
}

export const MODEL_PROPS = [
  'textField',
  'valueField',
  'itemDisabledField',
  'treeMode',
  'childrenField',
  'parentField',
  'items',
  'fieldNames',
  'getItemKey',
  'getItemLabel',
  'keyEquality',
  'isItemDisabled',
  'isItemLocked',
  'disabledField',
  'lockedField',
  'disabledReasonField',
  'lockedReasonField',
];

/** Executes loadLocale for WarTransferList. */
export async function loadLocale(host: TransferListHost, locale: string): Promise<boolean> {
  let ok = true;
  for (const l of transferLocaleChain(locale, [])) {
    if (transferLocaleLoaded(l) || l.toLowerCase().startsWith('qps'))
      continue;
    const loader =
      host.localeLoader ?? ((x: string) => transferBuiltinLoaders[x]?.());
    try {
      const pack = await loader(l);
      if (!pack) continue;
      transferRegisterLocale(
        l,
        'default' in pack && typeof pack.default === 'object'
          ? pack.default
          : (pack as TransferMessageBundle),
      );
    } catch (error) {
      ok = false;
      handleFire(host, 'localeloaderror', 'onLocaleLoadError', {
        locale: l,
        error,
      });
    }
  }
  return ok;
}

/** Executes setLocale for WarTransferList. */
export async function setLocale(host: TransferListHost, locale: string): Promise<void> {
  await host.loadLocale(locale);
  host.locale = locale;
  await host.updateComplete;
}
