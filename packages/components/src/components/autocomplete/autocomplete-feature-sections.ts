import { html, nothing } from 'lit';
import type { WarAutocomplete } from './war-autocomplete.js';

import type { Section, SectionItem } from '@warlockcode/warui-core/listbox/suggestion-sections';
import { autoCompleteFeature, registerAutoCompleteFeature } from './autocomplete-features.js';
import { createSectionProviders, createHistoryStore } from './autocomplete-feature-sections-providers.js';
/** Applies ensure sections for the autocomplete. */
export function applyEnsureSections(h: WarAutocomplete): void {
  const rc = h.recentSearches;
  const eq = h.emptyQuery;
  if (!rc && !eq && !h.suggestionProviders) {
    h['composer'] = undefined;
    return;
  }  if (rc) createHistoryStore(h, rc);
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
  }  const providers = createSectionProviders(h, rc, eq);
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
/** Renders sections for the autocomplete. */
export function renderSections(h: WarAutocomplete): unknown {
  if (h['sectionRows'].length === 0) return nothing;
  return h['sectionRows'].map((section) => renderSection(h, section));
}

/** Renders one suggestion section with its label and items. */
function renderSection(h: WarAutocomplete, section: Section) {
  return html`<div part="section" role="group" aria-label=${section.label}>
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
        ${section.items.map((item) => renderSectionItem(h, section, item))}
      </div>`;
}

/** Renders one clickable suggestion item. */
function renderSectionItem(
  h: WarAutocomplete,
  section: Section,
  item: SectionItem,
) {
  return html`<div
              part="option section-item"
              role="option"
              aria-selected="false"
              data-section=${section.id}
              @mousedown=${(e: Event) => e.preventDefault()}
              @click=${() => applySectionItemPick(h, item)}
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
            </div>`;
}


/** Applies section item pick for the autocomplete. */
export function applySectionItemPick(h: WarAutocomplete, item: SectionItem): void {
  const known = h['optionModel'].options.find(
    (o) => o.label.toLowerCase() === item.text.toLowerCase(),
  );
  if (known) h['choose'](known);
  else if (h['freeText']) {
    if (h.multiple) h['applyAddTag'](item.text);
    else h['model'].select(item.text);
    h['setOpen'](false);
  } else h.setInput(item.text);
  h['emit']('section-pick', { section: item.section, text: item.text });
}

registerAutoCompleteFeature('sections', {
  applyEnsureSections: applyEnsureSections,
  refreshSections: refreshSections,
  renderSections,
  applySectionItemPick: applySectionItemPick,
});

// Names published in 2.0.0.
export { applyEnsureSections as ensureSections, applySectionItemPick as pickSectionItem };
