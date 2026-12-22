import { normalizeLanguageItems, type WarTextAreaLanguageItem } from './text-area-patterns-helpers.js';
import type { WarTextAreaLanguageChangeDetail, WarTextAreaTranslationsChangeDetail } from './text-area-feature-event-types.js';
import { syncFormValue, syncHostFlags } from './text-area-form-integration.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Returns a map of all configured language codes to their current translated text. */
export function getTranslations(host: WarTextAreaHost): Record<string, string> {
  const items = normalizeLanguageItems(host.languages);
  const result: Record<string, string> = {};
  for (const item of items) {
    result[item.code] = host.internalTranslations[item.code] ?? '';
  }
  for (const [k, v] of Object.entries(host.internalTranslations)) {
    if (!(k in result)) result[k] = v;
  }
  return result;
}

/** Replaces the multi-language translation map and updates the active language text. */
export function setTranslations(
  host: WarTextAreaHost,
  map: Record<string, string>,
): void {
  const items = normalizeLanguageItems(host.languages);
  host.internalTranslations = { ...map };
  host.translations = { ...map };
  const active = resolveActiveLanguageCode(host, items);
  if (active) {
    const nextVal = host.internalTranslations[active] ?? '';
    host.pendingInternalValue = nextVal;
    host.value = nextVal;
    host.committedValue = nextVal;
    const ta = host.textareaElement;
    if (ta) ta.value = nextVal;
    syncFormValue(host);
  }
  emitTranslationsChanged(host, items, active);
}

/** Switches the active language tab in multi-language mode. */
export function handleSelectLanguage(
  host: WarTextAreaHost,
  code: string,
): boolean {
  const items = normalizeLanguageItems(host.languages);
  if (!items.some((item) => item.code === code)) return false;
  const prev = resolveActiveLanguageCode(host, items);
  if (prev) {
    host.internalTranslations = {
      ...host.internalTranslations,
      [prev]: host.value,
    };
  }
  host.activeLanguage = code;
  const nextVal = host.internalTranslations[code] ?? '';
  host.pendingInternalValue = nextVal;
  host.value = nextVal;
  host.committedValue = nextVal;
  const ta = host.textareaElement;
  if (ta) ta.value = nextVal;
  syncFormValue(host);
  syncHostFlags(host);
  if (prev !== code) {
    host.emit<WarTextAreaLanguageChangeDetail>('text-area-language-change', {
      language: code,
      previousLanguage: prev,
    });
  }
  emitTranslationsChanged(host, items, code);
  return true;
}

/** Resolve active language code for the text area. @exception default-path */
export function resolveActiveLanguageCode(
  host: WarTextAreaHost,
  items: readonly WarTextAreaLanguageItem[],
): string {
  if (items.length === 0) return '';
  if (
    host.activeLanguage &&
    items.some((item) => item.code === host.activeLanguage)
  ) {
    return host.activeLanguage;
  }
  return items[0]!.code;
}

/** Sync active language translation for the text area. */
export function syncActiveLanguageTranslation(
  host: WarTextAreaHost,
  nextValue: string,
): void {
  const items = normalizeLanguageItems(host.languages);
  if (items.length === 0) return;
  const active = resolveActiveLanguageCode(host, items);
  if (!active) return;
  host.internalTranslations = {
    ...host.internalTranslations,
    [active]: nextValue,
  };
  emitTranslationsChanged(host, items, active);
}

/** Emit translations changed for the text area. */
export function emitTranslationsChanged(
  host: WarTextAreaHost,
  items: readonly WarTextAreaLanguageItem[],
  activeLanguage: string,
): void {
  const translations = host.getTranslations();
  const completedCount = items.filter(
    (item) => (translations[item.code] ?? '').trim().length > 0,
  ).length;
  host.emit<WarTextAreaTranslationsChangeDetail>(
    'text-area-translations-change',
    {
      activeLanguage,
      translations,
      completedCount,
      totalCount: items.length,
    },
  );
}

export { renderLanguageTabs } from './text-area-patterns-language-view.js';
