import { html, nothing } from 'lit';
import type { BreadcrumbHost } from './breadcrumb-host.js';
import { formatPath } from './breadcrumb-menu.js';

/** Computes pathText for WarBreadcrumb. */
export function getPathText(host: BreadcrumbHost): string {
  return host.trail.map((item) => item.label).join(host.pathSeparator);
}

/** Executes copyPath for WarBreadcrumb. */
export async function handleCopyPath(host: BreadcrumbHost, format: 'text' | 'url' | 'markdown' = host.copyFormat,): Promise<boolean> {
  const text = formatPath(host.trail, format, host.pathSeparator);
  try {
    await navigator.clipboard?.writeText(text);
  } catch {
    return false;
  }
  host.isCopied = true;
  host.requestUpdate();
  host.emit('breadcrumb-copied', { text, format });
  globalThis.setTimeout(() => {
    host.isCopied = false;
    host.requestUpdate();
  }, 1500);
  return true;
}

/** Executes addFavorite for WarBreadcrumb. */
export function applyFavorite(host: BreadcrumbHost): void {
  const items = host.trail;
  const label = host.pathText;
  if (host.favorites.some((favorite) => favorite.label === label)) return;
  const href = items.at(-1)?.href;
  host.favorites = [...host.favorites, { label, ...(href ? { href } : {}) }];
  host.emit('breadcrumb-favorite-change', { favorites: host.favorites });
}

/** Executes renderTools for WarBreadcrumb. */
export function renderTools(host: BreadcrumbHost) {
  const favorites = host.favorites;
  return html`<span part="tools">
    ${
      renderEditTool(host)
    }
    ${
      renderCopyTool(host)
    }
    ${
      renderFavoriteTool(host, favorites)
    }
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
