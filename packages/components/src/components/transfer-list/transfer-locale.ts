import { type TransferEntry } from './transfer-model.js';

import { transferFormat, transferListMessages } from './transfer-messages.js';

import { transferBuiltinLoaders, transferLocaleChain, transferLocaleLoaded, transferLocalePack, transferPseudo, transferRegisterLocale, type TransferMessageBundle } from './transfer-i18n.js';

import { emitTransferEvent } from './transfer-events.js';

import type { WarTransferListHost } from './transfer-host.js';


/** Gets normalize options. */
export function getNormalizeOptions(host: WarTransferListHost) {
    return {
      fieldNames: host.fieldNames,
      getItemKey: host.getItemKey,
      getItemLabel: host.getItemLabel,
      isItemDisabled: host.isItemDisabled,
      isItemLocked: host.isItemLocked,
      keyEquality: host.keyEquality,
    };
  }

/** Tells whether selectable. */
export function isSelectable(host: WarTransferListHost, e: TransferEntry): boolean {
    return (
      !e.disabled && !host.disabled && (!e.locked || host.lockedSelectable)
    );
  }

/** Tells whether movable. */
export function isMovable(host: WarTransferListHost, e: TransferEntry): boolean {
    return !e.disabled && !e.locked;
  }

/** Gets side title. */
export function getSideTitle(host: WarTransferListHost, side: string): string {
    if (host.titles?.length) {
      if (side === 'source') return host.titles[0] ?? getTranslation(host, 'sourceTitle');
      const own = host.targets?.find((b) => b.id === side)?.title;
      return own ?? host.titles[1] ?? getTranslation(host, 'targetTitle');
    }
    if (side === 'source') return host.sourceTitle ?? getTranslation(host, 'sourceTitle');
    const t = host.targets?.find((b) => b.id === side);
    return t?.title ?? host.targetTitle ?? getTranslation(host, 'targetTitle');
  }

/** Formats number. */
export function formatNumber(host: WarTransferListHost, n: number): string {
    const loc = host.loc;
    const tag =
      loc && host.numberingSystem ? `${loc}-u-nu-${host.numberingSystem}` : loc;
    const opts: Intl.NumberFormatOptions = {
      ...(host.compactCounts ? { notation: 'compact' } : {}),
      ...host.numberFormatOptions,
    };
    const id = `${tag ?? ''}|${JSON.stringify(opts)}`;
    let nf = host.nfCache.get(id);
    if (!nf) {
      try {
        nf = new Intl.NumberFormat(tag, opts);
      } catch {
        nf = new Intl.NumberFormat(undefined, opts);
      }
      host.nfCache.set(id, nf);
    }
    return nf.format(n);
  }

/** Gets message lookup. */
export function getMessageLookup(host: WarTransferListHost, key: string): { text: string; from: string } | undefined {
    const loc = host.loc;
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

/** Gets translation. */
export function getTranslation(host: WarTransferListHost, key: string, values: Record<string, string | number> = {}): string {
    if (host.showMessageKeys) return `⟦${key}⟧`;
    const hit = getMessageLookup(host, key);
    const loc = host.loc;
    if (!hit) {
      host.onMissingMessage?.(key, loc);
      emitTransferEvent(host, 'missingmessage', '__none', { key, locale: loc });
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
      if (!host.fallbacks.has(key))
        host.fallbacks.set(key, { key, requested: loc, from: hit.from });
      if (host.showFallbackOverlay) text = `${text} [${hit.from}]`;
    }
    if (pseudo) text = transferPseudo(text, host.pseudoOptions?.expansion);
    return transferFormat(text, values, loc, {
      number: (n) => formatNumber(host, n),
      plural: host.pluralRules
        ? (n) => host.pluralRules?.(n, loc) ?? 'other'
        : undefined,
    });
  }

/** Every message key of the bundle. */
export function getMessageKeys(): string[] {
    return Object.keys(transferListMessages);
  }

/** The unformatted pattern a key resolves to. */
export function resolveMessage(host: WarTransferListHost, key: string): string | undefined {
    const hit = getMessageLookup(host, key);
    if (!hit) host.onMissingMessage?.(key, host.loc);
    return hit?.text;
  }

/** Formats a bundle key, or a raw pattern, with the active locale. */
export function formatMessage(host: WarTransferListHost, keyOrPattern: string, values: Record<string, string | number> = {}): string {
    if (getMessageLookup(host, keyOrPattern)) return getTranslation(host, keyOrPattern, values);
    const loc = host.loc;
    return transferFormat(keyOrPattern, values, loc, {
      number: (n) => formatNumber(host, n),
      plural: host.pluralRules
        ? (n) => host.pluralRules?.(n, loc) ?? 'other'
        : undefined,
    });
  }

/** The keys that fell back to another locale. */
export function getFallbackReport(host: WarTransferListHost): Array<{ key: string; requested: string; from: string }> {
    return [...host.fallbacks.values()];
  }

/** Loads a locale pack on demand; resolves false when it cannot load. */
export async function loadLocale(host: WarTransferListHost, locale: string): Promise<boolean> {
    let isComplete = true;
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
        isComplete = false;
        emitTransferEvent(host, 'localeloaderror', 'onLocaleLoadError', {
          locale: l,
          error,
        });
      }
    }
    return isComplete;
  }

/** Loads the pack, then switches the locale. */
export async function setLocale(host: WarTransferListHost, locale: string): Promise<void> {
    await loadLocale(host, locale);
    host.locale = locale;
    await host.updateComplete;
  }
