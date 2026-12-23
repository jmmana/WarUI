import { html, nothing } from 'lit';
import type { WarInputGroupSuggestion } from '../input-group-model.js';
import type { InputGroupHost as Host } from '../input-group-host.js';

/** Looks up suggestions for the typed text and opens the list. */
export async function updateSuggestions(host: Host, query: string): Promise<void> {
  if (!host.suggestions && !host.provider) return;
  const id = ++host.requestId;
  let found: readonly WarInputGroupSuggestion[] = [];
  try {
    if (host.provider) found = query ? await host.provider(query) : [];
    else {
      const source = host.suggestions!;
      const list =
        typeof source === 'function'
          ? await source(query)
          : source.filter((item) =>
              item.toLowerCase().includes(query.toLowerCase()),
            );
      const recent = host.recent && !query ? host.recentValues : [];
      const sorted = host.locale
        ? [...list].sort(new Intl.Collator(host.locale).compare)
        : list;
      found = [...new Set([...recent, ...sorted])].map((label) => ({
        label,
      }));
    }
  } catch (error) {
    host.errorState = error instanceof Error ? error.message : String(error);
    return;
  }
  if (id !== host.requestId) return;
  host.matches_ = found.length;
  host.options_ = found.slice(0, 8);
  host.active = -1;
  host.open = found.length ? 'suggest' : '';
}

/** Writes a chosen suggestion into its parts. */
export function applySuggestion(host: Host, item: WarInputGroupSuggestion): void {
  for (const [part, value] of Object.entries(
    item.values ?? { [host.parts[0]!.name]: item.label },
  ))
    host.write(part, value);
  host.open = '';
  host.fire('change', host.detail(host.parts[0]!.name, 'user'));
}

/** Moves through the open suggestion list; true when the key was used. */
export function handleSuggestKey(host: Host, event: KeyboardEvent): boolean {
  if (host.open !== 'suggest' || !host.options_.length) return false;
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    const n = host.options_.length;
    host.active =
      (host.active + (event.key === 'ArrowDown' ? 1 : -1) + n) % n;
    return true;
  }
  if (event.key === 'Enter' && host.active >= 0) {
    event.preventDefault();
    applySuggestion(host, host.options_[host.active]!);
    return true;
  }
  return false;
}

/** Renders the suggestion list. */
export function renderList(host: Host) {
  return html`<ul part="suggestions" role="listbox">
    ${host.options_.map(
      (item, i) =>
        html`<li
          role="option"
          aria-selected=${i === host.active}
          aria-posinset=${i + 1}
          aria-setsize=${host.options_.length}
          @pointerdown=${(event: Event) => {
            event.preventDefault();
            applySuggestion(host, item);
          }}
        >
          ${item.label}
        </li>`,
    )}
    ${
      host.matches_ > host.options_.length
        ? html`<li role="presentation" data-more>
            +${new Intl.NumberFormat(host.language).format(host.matches_ - host.options_.length)}
          </li>`
        : nothing
    }
  </ul>`;
}
