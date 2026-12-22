import { normalizeLanguageItems, type WarTextAreaLanguageItem } from './text-area-patterns-helpers.js';
import { nothing, html, type TemplateResult } from 'lit';
import { getMessage } from './text-area-i18n-messages.js';
import type { WarTextAreaHost } from './text-area-host.js';
import { resolveActiveLanguageCode } from './text-area-patterns-language.js';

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
