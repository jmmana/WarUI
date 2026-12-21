import { html, nothing } from 'lit';
import type { BreadcrumbHost } from './breadcrumb-host.js';
import { handleEditKeydown } from './breadcrumb-keyboard.js';

/** Executes startEdit for WarBreadcrumb. */
export function openEditor(host: BreadcrumbHost): void {
  host.draft = host.pathText;
  host.isEditing = true;
  host.suggestionList = [];
  host.requestUpdate();
  void host.updateComplete.then(() =>
    host.renderRoot
      .querySelector<HTMLInputElement>('[part="path-input"]')
      ?.focus(),
  );
}

/** Executes renderEditor for WarBreadcrumb. */
export function renderEditor(host: BreadcrumbHost) {
  const list = host.suggestionList;
  return html`<div part="editor">
    <input
      part="path-input"
      type="text"
      .value=${host.draft}
      aria-label=${host.getMessage('breadcrumbEdit')}
      @input=${(event: Event) => {
        host.draft = (event.target as HTMLInputElement).value;
        void loadSuggestions(host);
      }}
      @keydown=${(event: KeyboardEvent) => handleEditKeydown(host, event)}
    />
    ${
      list.length
        ? html`<ul part="suggestions" role="listbox">
            ${list.map(
              (entry) =>
                html`<li
                  role="option"
                  @click=${() => {
                    host.draft = entry;
                    host.suggestionList = [];
                    host.requestUpdate();
                  }}
                >
                  ${entry}
                </li>`,
            )}
          </ul>`
        : nothing
    }
  </div>`;
}

/** Executes refreshSuggestions for WarBreadcrumb. */
export async function loadSuggestions(host: BreadcrumbHost): Promise<void> {
  const text = host.draft;
  const base = host.suggest
    ? await host.suggest(text)
    : [...host.suggestions];
  host.suggestionList = text
    ? base.filter(
        (entry) =>
          entry.toLowerCase().startsWith(text.toLowerCase()) &&
          entry !== text,
      )
    : [];
  host.requestUpdate();
}
