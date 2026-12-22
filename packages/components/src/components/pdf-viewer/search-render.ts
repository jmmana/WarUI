/** The search bar. */
import { html, type TemplateResult } from 'lit';
import { live } from 'lit/directives/live.js';
import type { PdfViewerApi } from './pdf-viewer-api.js';
import { renderIcon, type PdfIcon } from './pdf-viewer-icons.js';
import type { SearchController } from './search-controller.js';

/** Waits for a pause in typing before reading the pages. */
const DELAY = 250;
const timers = new WeakMap<SearchController, ReturnType<typeof setTimeout>>();

function handleInput(search: SearchController, event: Event): void {
  const { value } = event.target as HTMLInputElement;
  clearTimeout(timers.get(search));
  search.query = value;
  timers.set(
    search,
    setTimeout(() => void search.run(value), DELAY),
  );
}

/** Enter goes to the next match, Shift+Enter to the previous one. */
function handleKey(search: SearchController, event: KeyboardEvent): void {
  if (event.key !== 'Enter' || event.isComposing) return;
  event.preventDefault();
  clearTimeout(timers.get(search));
  const { value } = event.target as HTMLInputElement;
  if (search.query === value && search.hasRun(value))
    search.step(event.shiftKey ? -1 : 1);
  else void search.run(value);
}

function renderButton(
  host: PdfViewerApi,
  icon: PdfIcon,
  label: string,
  run: () => void,
  disabled = false,
): TemplateResult {
  const name = host.getText(label);
  return html`<button
    type="button"
    class="control"
    part="button"
    aria-label=${name}
    title=${name}
    ?disabled=${disabled}
    @click=${run}
  >
    ${renderIcon(icon)}
  </button>`;
}

function renderToggle(
  host: PdfViewerApi,
  search: SearchController,
  option: 'matchCase' | 'wholeWord',
  text: string,
  label: string,
): TemplateResult {
  const pressed = search.options[option] === true;
  const name = host.getText(label);
  return html`<button
    type="button"
    class="control toggle"
    part="button"
    aria-label=${name}
    title=${name}
    aria-pressed=${pressed}
    @click=${() => {
      void search.run(search.query, { ...search.options, [option]: !pressed });
      host.requestUpdate();
    }}
  >
    <span aria-hidden="true">${text}</span>
  </button>`;
}

function getCountText(host: PdfViewerApi): string {
  const { query, current, total, busy } = host.searchInfo;
  if (!query.trim()) return '';
  if (total) return host.getText('pdfViewerSearchResult', { current, total });
  return host.getText(busy ? 'pdfViewerSearching' : 'pdfViewerSearchNone');
}

/** Renders the query box, the count and the buttons. */
export function renderSearchBar(
  host: PdfViewerApi,
  search: SearchController,
): TemplateResult {
  const none = !host.searchInfo.total;
  const label = host.getText('pdfViewerSearch');
  return html`<div class="search" part="search" role="search">
    <input
      type="search"
      enterkeyhint="search"
      autocomplete="off"
      aria-label=${label}
      placeholder=${label}
      .value=${live(search.query)}
      @input=${(event: Event) => handleInput(search, event)}
      @keydown=${(event: KeyboardEvent) => handleKey(search, event)}
    />
    <span class="count">${getCountText(host)}</span>
    <div class="group">
      ${renderToggle(host, search, 'matchCase', 'Aa', 'pdfViewerMatchCase')}
      ${renderToggle(host, search, 'wholeWord', '“ab”', 'pdfViewerWholeWord')}
      ${renderButton(host, 'up', 'pdfViewerPreviousMatch', () => search.step(-1), none)}
      ${renderButton(host, 'down', 'pdfViewerNextMatch', () => search.step(1), none)}
      ${renderButton(host, 'close', 'pdfViewerCloseSearch', () => host.closeSearch())}
    </div>
  </div>`;
}
