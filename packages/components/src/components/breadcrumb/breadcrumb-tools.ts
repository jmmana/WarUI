import { html, nothing } from 'lit';
import type { BreadcrumbHost } from './breadcrumb-host.js';

export { applyFavorite, getPathText, handleCopyPath } from './breadcrumb-tool-actions.js';

/** The tool buttons and the status that announces a copy. */
export function renderTools(host: BreadcrumbHost) {
  return html`<span part="tools">
    ${renderEditTool(host)} ${renderCopyTool(host)}
    ${renderFavoriteTool(host, host.favorites)}
    <span class="visually-hidden" role="status"
      >${host.isCopied ? host.getMessage('breadcrumbCopied') : ''}</span
    >
  </span>`;
}

/** Renders the edit button of the breadcrumb tools. */
function renderEditTool(host: BreadcrumbHost): unknown {
  return host.editable
    ? html`<button
            type="button"
            part="edit"
            @click=${() => host.startEdit()}
          >
            ${host.getMessage('breadcrumbEdit')}
          </button>`
    : nothing;
}

/** Renders the copy-link button of the breadcrumb tools. */
function renderCopyTool(host: BreadcrumbHost): unknown {
  return host.copyButton
    ? html`<button
            type="button"
            part="copy"
            @click=${() => void host.copyPath()}
          >
            ${host.getMessage('breadcrumbCopy')}
          </button>`
    : nothing;
}

/** Renders the favorite button and its saved-trails menu. */
function renderFavoriteTool(host: BreadcrumbHost, favorites: readonly { label: string; href?: string; }[]): unknown {
  return host.favoriteButton
    ? html`<button
              type="button"
              part="favorite"
              aria-pressed=${String(favorites.some((f) => f.label === host.pathText))}
              aria-label=${host.getMessage('breadcrumbFavorite')}
              @click=${() => host.addFavorite()}
            >
              ☆
            </button>
            ${favorites.length
        ? html`<span class="favorites-wrap"
                    ><button
                      type="button"
                      part="favorites-button"
                      aria-haspopup="menu"
                      aria-expanded=${String(host.menu?.key === 'favorites')}
                      @click=${() => {
            host.menu =
              host.menu?.key === 'favorites'
                ? undefined
                : {
                  key: 'favorites',
                  entries: favorites.map((f) => ({
                    label: f.label,
                    ...(f.href ? { href: f.href } : {}),
                  })),
                  loading: false,
                  error: false,
                  query: '',
                };
            host.requestUpdate();
          } }
                    >
                      ${host.getMessage('breadcrumbFavorites')}
                    </button>
                    ${host.menu?.key === 'favorites'
            ? host.renderFeature('menu', host.menu.entries, -1)
            : nothing}</span
                  >`
        : nothing}`
    : nothing;
}
