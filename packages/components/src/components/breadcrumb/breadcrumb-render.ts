import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { keyed } from 'lit/directives/keyed.js';
import { loadFeature } from '../../base/features.js';
import { safeHref } from '../icon-button/icon-sanitizer.js';
import { fileSeparator } from './breadcrumb-data.js';
import type { BreadcrumbHost } from './breadcrumb-host.js';
import { renderShortcutHelp } from './breadcrumb-menu.js';
import type { WarBreadcrumbItem } from './breadcrumb-types.js';
import { renderEditor } from './breadcrumb-editor.js';
import { getEntries, getListStyle } from './breadcrumb-layout.js';
import { renderTools } from './breadcrumb-tools.js';
import { renderItem } from './breadcrumb-render-item.js';
import { getActiveIndex } from './breadcrumb-navigation.js';
import { getErrorText } from './breadcrumb-trail.js';
import { getEffectiveSeparator } from './breadcrumb-i18n.js';

/** Executes render for WarBreadcrumb. */
export function render(host: BreadcrumbHost) {
  const started = host.metrics ? globalThis.performance.now() : 0;
  if (host.metrics && host.metricsMarks)
    globalThis.performance.mark?.('war-breadcrumb-render-start');
  host.renderStarted = started;
  const items = host.trail;
  const currentIndex = getActiveIndex(host, items);
  if (!items.length && host.emptyTemplate && !host.error)
    return html`<div part="empty">${host.emptyTemplate()}</div>`;
  const named = host.labelledBy
    ? undefined
    : host.label || host.getMessage('breadcrumbNavigation');
  return html`<nav
    part="navigation"
    role=${host.landmark === 'region' ? 'region' : nothing}
    aria-label=${ifDefined(named)}
    aria-labelledby=${ifDefined(host.labelledBy || undefined)}
  >
    ${
      host.error
        ? html`<span part="error" role="alert">${getErrorText(host)}</span>`
        : nothing
    }
    ${
      host.isEditing
        ? renderEditor(host)
        : html`<ol
            part="list"
            role=${host.listSemantics === 'list' ? 'list' : nothing}
            style=${getListStyle(host)}
            @keydown=${host.handleListKeydown}
          >
            ${renderEntries(host, items, currentIndex)}
          </ol>`
    }
    ${renderTools(host)} ${renderShortcutHelp(host.shortcuts && host.isHelpOpen, (key) => host.getMessage(key))}
    <span
      class="visually-hidden"
      part="announcer"
      role="status"
      aria-live=${host.announceLevel === 'detailed' ? 'assertive' : 'polite'}
      >${host.announce ? host.announcement : ''}</span
    >
  </nav>`;
}

/** Executes renderEntries for WarBreadcrumb. */
export function renderEntries(host: BreadcrumbHost, items: readonly WarBreadcrumbItem[], currentIndex: number,) {
  const width = host.width;
  if (
    host.mobileMode === 'back' &&
    width > 0 &&
    width < host.breakpoint &&
    items.length > 1
  ) {
    const parentIndex = Math.max(0, currentIndex - 1);
    const parent = items[parentIndex] as WarBreadcrumbItem;
    const href = safeHref(parent.href);
    return html`<li part="item" data-back>
      ${
        href
          ? html`<a part="link" href=${href}
              ><span aria-hidden="true">‹ </span>${parent.label}</a
            >`
          : html`<span part="label"
              ><span aria-hidden="true">‹ </span>${parent.label}</span
            >`
      }
    </li>`;
  }
  return getEntries(host, items, currentIndex).map((entry, position) =>
    entry.kind === 'item'
      ? keyed(
          `${entry.index}:${entry.item.label}`,
          renderItem(host, entry.item, entry.index, entry.index === currentIndex),
        )
      : renderGap(host, entry.hidden, position),
  );
}

/** Executes renderGap for WarBreadcrumb. */
export function renderGap(host: BreadcrumbHost, hidden: readonly { item: WarBreadcrumbItem; index: number }[], position: number,) {
  const label =
    host.ellipsisLabel ||
    host.getMessage('breadcrumbMoreCount', { n: hidden.length });
  const menu = host.overflowMode === 'menu';
  const button = renderGapButton(label, menu, host);
  const preview = hidden.map(({ item }) => item.label).join(' / ');
  if (host.previewHidden && !menu) void loadFeature(host, 'tooltip');
  return html`<li part="item" data-gap>
    ${position > 0 ? renderSeparator(host) : nothing}
    ${
      host.previewHidden && !menu
        ? html`<war-tooltip
            .content=${preview}
            .openDelay=${host.previewDelay}
            >${button}</war-tooltip
          >`
        : button
    }
    ${
      menu && host.isMenuOpen
        ? html`<ul
            part="menu"
            role="list"
            data-placement=${host.menuPlacement}
          >
            ${hidden.map(
              ({ item }) =>
                html`<li>
                  ${
                    safeHref(item.href)
                      ? html`<a
                          part="link"
                          href=${safeHref(item.href) as string}
                          >${item.label}</a
                        >`
                      : html`<span part="label">${item.label}</span>`
                  }
                </li>`,
            )}
          </ul>`
        : nothing
    }
  </li>`;
}

/** Renders the button that stands for the hidden breadcrumb items. */
function renderGapButton(label: string, menu: boolean, host: BreadcrumbHost) {
  return html`<button
    type="button"
    part="ellipsis"
    aria-label=${label}
    aria-expanded=${menu ? String(host.isMenuOpen) : 'false'}
    aria-haspopup=${menu ? 'true' : nothing}
    @click=${() => {
      if (menu) {
        host.isMenuOpen = !host.isMenuOpen;
        host.requestUpdate();
      } else host.setExpanded(true);
    } }
  >
    …
  </button>`;
}

/** Executes renderSeparator for WarBreadcrumb. */
export function renderSeparator(host: BreadcrumbHost) {
  const custom = host.separatorTemplate?.();
  const slotted = host.querySelector(':scope > [slot="separator"]');
  return html`<span
    part="separator"
    aria-hidden=${host.decorative ? 'true' : nothing}
    >${
      custom ??
      (slotted
        ? (slotted.textContent ?? '')
        : host.mode === 'filesystem'
          ? fileSeparator(host.rootStyle, getEffectiveSeparator(host))
          : getEffectiveSeparator(host))
    }</span
  >`;
}
