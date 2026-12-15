import { html, nothing } from 'lit';
import type { WarAutocomplete } from './war-autocomplete.js';
import { registerAutoCompleteFeature } from './autocomplete-features.js';

import type { HistoryConfig } from '@warlockcode/warui-core/listbox/history-store';
import type {
  SectionItem,
  SectionProvider,
} from '@warlockcode/warui-core/listbox/suggestion-sections';
import { autoCompleteFeature } from './autocomplete-features.js';
export function ensureSections(h: WarAutocomplete): void {
  const rc = h.recentSearches;
  const eq = h.emptyQuery;
  if (!rc && !eq && !h.suggestionProviders) {
    h['composer'] = undefined;
    return;
  }
  if (rc) {
    const cfg: HistoryConfig = { ...rc };
    if (h.piiFilter) {
      const prev = cfg.isSensitive;
      cfg.isSensitive = (t) =>
        autoCompleteFeature('security').autoCompleteDetectPii(t).length > 0 ||
        (prev?.(t) ?? false);
    }
    if (h.sensitive) cfg.private = true;
    delete (cfg as Record<string, unknown>).label;
    delete (cfg as Record<string, unknown>).limit;
    delete (cfg as Record<string, unknown>).showWhileTyping;
    delete (cfg as Record<string, unknown>).syncTabs;
    const userConsent = cfg.hasConsent;
    h['history'] = new (autoCompleteFeature('history').HistoryStore)({
      ...cfg,
      hasConsent: () =>
        h['consentGranted'] && (userConsent ? userConsent() : true),
      onEvent: (ev) => {
        const names: Record<string, string> = {
          record: 'recent-add',
          remove: 'recent-remove',
          clear: 'history-clear',
          pin: 'pin-change',
          sync: 'recent-sync',
          storageError: 'recent-error',
        };
        const name = names[ev.type];
        if (name) h['emit'](name, ev);
        cfg.onEvent?.(ev);
      },
      ...(h.suggestionContext ? { context: h.suggestionContext } : {}),
    });
  }
  const composer = new (autoCompleteFeature('history').SectionComposer)({
    ...(eq?.maxTotal ? { totalLimit: eq.maxTotal } : {}),
    ...(eq?.dedupeAcross === false ? { dedupe: false } : {}),
    onProviderError: (detail) => h['emit']('provider-error', detail),
  });
  if (rc?.syncTabs && !h['storageSync'] && typeof window !== 'undefined') {
    h['storageSync'] = () => {
      h['history']?.reload();
      refreshSections(h);
    };
    window.addEventListener('storage', h['storageSync']);
  }
  const providers: SectionProvider[] = [];
  if (eq?.pinned?.length)
    providers.push({
      id: 'pinned',
      label: eq.pinnedLabel ?? 'Pinned',
      when: 'empty',
      items: () =>
        (eq.pinned ?? []).map((text) => ({ text, section: 'pinned' })),
    });
  if (h['history'])
    providers.push({
      ...autoCompleteFeature('history').recentsProvider(
        h['history'],
        rc?.label ?? 'Recent',
        rc?.limit ?? 5,
      ),
      when: rc?.showWhileTyping ? 'always' : 'empty',
    });
  if (eq?.popular)
    providers.push({
      id: 'popular',
      label: eq.popularLabel ?? 'Popular',
      when: 'empty',
      limit: eq.popularLimit ?? 5,
      items: () =>
        (typeof eq.popular === 'function'
          ? eq.popular()
          : (eq.popular ?? [])
        ).map((text): SectionItem => ({ text, section: 'popular' })),
    });
  for (const p of h.suggestionProviders ?? []) providers.push(p);
  const order = eq?.order;
  if (order)
    providers.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  for (const p of providers) composer.register(p);
  h['composer'] = composer;
}

export function refreshSections(h: WarAutocomplete): void {
  if (!h['composer']) return;
  void h['composer']
    .compose(h['typed'] ? h['model'].inputValue : '', h.suggestionContext)
    .then((sections) => {
      if (!sections) return;
      h['sectionRows'] = sections;
      h.requestUpdate();
    });
}

export function renderSections(h: WarAutocomplete): unknown {
  if (h['sectionRows'].length === 0) return nothing;
  return h['sectionRows'].map(
    (section) =>
      html`<div part="section" role="group" aria-label=${section.label}>
        <div part="section-label" role="presentation">
          ${h.sectionHeaderTemplate ? h.sectionHeaderTemplate({ id: section.id, label: section.label, count: section.items.length }) : section.label}
          ${
            section.id === 'recent' && h.recentSearches
              ? html`<button
                  part="history-clear"
                  type="button"
                  tabindex="-1"
                  @mousedown=${(e: Event) => e.preventDefault()}
                  @click=${() => h.clearRecent()}
                >
                  Clear
                </button>`
              : nothing
          }
        </div>
        ${section.items.map(
          (item) =>
            html`<div
              part="option section-item"
              role="option"
              aria-selected="false"
              data-section=${section.id}
              @mousedown=${(e: Event) => e.preventDefault()}
              @click=${() => pickSectionItem(h, item)}
            >
              ${h.sectionTemplates?.[section.id]?.(item) ?? item.text}
              ${
                section.id === 'recent'
                  ? html`<button
                      part="recent-remove"
                      type="button"
                      tabindex="-1"
                      aria-label=${`Remove ${item.text}`}
                      @mousedown=${(e: Event) => e.preventDefault()}
                      @click=${(e: Event) => {
                        e.stopPropagation();
                        h.removeRecent(item.text);
                      }}
                    >
                      ×
                    </button>`
                  : nothing
              }
            </div>`,
        )}
      </div>`,
  );
}

export function pickSectionItem(h: WarAutocomplete, item: SectionItem): void {
  const known = h['optionModel'].options.find(
    (o) => o.label.toLowerCase() === item.text.toLowerCase(),
  );
  if (known) h['choose'](known);
  else if (h['freeText']) {
    if (h.multiple) h['addTag'](item.text);
    else h['model'].select(item.text);
    h['setOpen'](false);
  } else h.setInput(item.text);
  h['emit']('section-pick', { section: item.section, text: item.text });
}

registerAutoCompleteFeature('sections', {
  ensureSections,
  refreshSections,
  renderSections,
  pickSectionItem,
});
