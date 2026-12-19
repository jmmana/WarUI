import {
  normalizeLanguageItems,
  type WarTextAreaLanguageItem,
} from './text-area-patterns-helpers.js';
import type {
  WarTextAreaLanguageChangeDetail,
  WarTextAreaTranslationsChangeDetail,
} from './text-area-feature-event-types.js';
import { nothing, html, type TemplateResult } from 'lit';
import { getMessage } from './text-area-i18n-messages.js';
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

/** Resolve active language code for the text area. */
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

/** Render language tabs for the text area. */
export function renderLanguageTabs(
  host: WarTextAreaHost,
): typeof nothing | TemplateResult<1> {
  const items = normalizeLanguageItems(host.languages);
  if (items.length === 0) return nothing;
  const { active, translations, completed } = resolveLanguageProgress(host, items);

  return html`<div part="language-tabs" class="pattern-tabs">
    <div
      class="tab-strip"
      role="tablist"
      aria-label=${getMessage(host, 'textAreaLanguagesLabel')}
      @keydown=${(e: KeyboardEvent) => {
        const idx = items.findIndex((it) => it.code === active);
        if (idx === -1) return;
        let nextIdx = -1;
        const isRtl = host.resolvedDirection === 'rtl';
        if (e.key === 'ArrowRight') {
          nextIdx = isRtl
            ? (idx - 1 + items.length) % items.length
            : (idx + 1) % items.length;
        } else if (e.key === 'ArrowLeft') {
          nextIdx = isRtl
            ? (idx + 1) % items.length
            : (idx - 1 + items.length) % items.length;
        } else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = items.length - 1;
        if (nextIdx >= 0) {
          e.preventDefault();
          const target = items[nextIdx]!;
          host.selectLanguage(target.code);
          void host.updateComplete.then(() => {
            host.shadowRoot
              ?.querySelector<HTMLElement>(`[data-lang-code="${target.code}"]`)
              ?.focus();
          });
        }
      }}
    >
      ${renderPatternTab(host, items, active, translations)}
    </div>
    <span class="option-meta">
      ${getMessage(host, 'textAreaLanguagesCompleteness', {
        completed,
        total: items.length,
      })}
    </span>
  </div>`;
}

/** Resolve the language progress for renderLanguageTabs. */
function resolveLanguageProgress(host: WarTextAreaHost, items: readonly WarTextAreaLanguageItem[]) {
  const active = resolveActiveLanguageCode(host, items);
  const translations = host.getTranslations();
  const completed = items.filter(
    (item) => (translations[item.code] ?? '').trim().length > 0,
  ).length;
  return { active, translations, completed };
}



/** Render the pattern tab section. */
function renderPatternTab(host: WarTextAreaHost, items: readonly WarTextAreaLanguageItem[], active: string, translations: Record<string, string>): TemplateResult<1>[] {
  return items.map((item) => {
        const selected = item.code === active;
        const filled = (translations[item.code] ?? '').trim().length > 0;
        return html`<button
          type="button"
          role="tab"
          class="pattern-tab"
          data-lang-code=${item.code}
          aria-selected=${selected ? 'true' : 'false'}
          tabindex=${selected ? '0' : '-1'}
          @click=${() => host.selectLanguage(item.code)}
        >
          <span
            class=${`lang-dot ${filled ? 'is-filled' : ''}`}
            aria-hidden="true"
          ></span>
          <span>${item.label}</span>
        </button>`;
      });
}

