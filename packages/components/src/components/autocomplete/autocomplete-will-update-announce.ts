import type { AutocompleteHost } from './autocomplete-host.js';
import { getResultsMessage } from './autocomplete-form-state.js';

/** Computes the screen-reader announcement for the current state. */
export function computeAnnouncement(host: AutocompleteHost): string {
  const asyncState = host.source?.state;
  return (
    host.announcements?.enabled === false
      ? ''
      : host.open && host.source && host.announcements
        ? host.source.announcement
        : host.open
          ? asyncState === 'loading'
            ? (host.spokenMessages?.loading ?? host.loadingText)
            : host.source?.loadingMoreItems
              ? host.loadingMoreText
              : asyncState === 'error'
                ? (host.spokenMessages?.error ?? host.errorText)
                : host.results.length === 0
                  ? (host.spokenMessages?.noResults ?? host.noResultsText)
                  : getResultsMessage(host, host.results.length)
          : ''
  );
}
