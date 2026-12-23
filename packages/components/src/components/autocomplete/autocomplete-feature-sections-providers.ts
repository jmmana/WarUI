import type { HistoryConfig } from '@warlockcode/warui-core/listbox/history-store';
import type {
  SectionItem,
  SectionProvider,
} from '@warlockcode/warui-core/listbox/suggestion-sections';
import { autoCompleteFeature } from './autocomplete-features.js';
import type { WarAutocomplete } from './war-autocomplete.js';

/** Creates the recent-searches history store from its config. */
export function createHistoryStore(
  h: WarAutocomplete,
  rc: NonNullable<WarAutocomplete['recentSearches']>,
): void {
    const cfg: HistoryConfig = { ...rc };
    if (h.piiFilter) {
      const prev = cfg.isSensitive;
      cfg.isSensitive = (t) =>
        autoCompleteFeature('security').getAutoCompleteDetectPii(t).length > 0 ||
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
        h['isConsentGranted'] && (userConsent ? userConsent() : true),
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

/** Builds the pinned, recent, popular and custom suggestion providers. */
export function createSectionProviders(
  h: WarAutocomplete,
  rc: WarAutocomplete['recentSearches'],
  eq: WarAutocomplete['emptyQuery'],
): SectionProvider[] {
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
  return providers;
}
