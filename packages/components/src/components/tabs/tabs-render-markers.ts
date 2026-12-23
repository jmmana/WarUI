import { formatCount } from '@warlockcode/warui-core/i18n/formatters';
import { html, nothing } from 'lit';
import type { Tab } from './tabs-types.js';
import type { TabsHost } from './tabs-host.js';

/** Renders a decorative symbol with its screen-reader text. */
function renderMarker(symbol: string, text: string) {
  return html`<span class="marker" aria-hidden="true">${symbol}</span
    ><span class="sr">${text}</span>`;
}

/** Renders the numeric or text badge of a tab with its screen-reader text. */
export function renderBadge(host: TabsHost, tab: Tab) {
  if (tab.badge === undefined) return nothing;
  const count = typeof tab.badge === 'number' ? tab.badge : undefined;
  return html`<span class="badge" aria-hidden="true"
      >${
        count === undefined
          ? tab.badge
          : formatCount(count, host.badgeMax, host.resolvedLocale())
      }</span
    ><span class="sr"
      >${
        count === undefined
          ? tab.badge
          : host.text('tabsUnread', { count })
      }</span
    >`;
}

/** Renders the state markers of a tab: unread dot, modified, errors, loading, locked, pinned, completed. */
export function renderMarkers(host: TabsHost, tab: Tab) {
  const errors = host.errorCount(tab.value);
  const modified = tab.modified || host.dirty.includes(tab.value);
  const locked =
    !!tab.permission && !host.permissions.includes(tab.permission);
  const marker = renderMarker;
  return html`${tab.dot ? marker('●', host.text('tabsUnread', { count: 1 })) : nothing}${
      modified ? marker('*', host.text('tabsModified')) : nothing
    }${
      errors
        ? marker('⚠', host.text('tabsErrors', { count: errors }))
        : nothing
    }${tab.error ? marker('⚠', tab.error) : nothing}${
      tab.loading ? marker('…', host.text('tabsLoading')) : nothing
    }${locked ? marker('🔒', host.text('tabsLocked')) : nothing}${
      tab.pinned ? marker('📌', host.text('tabsPinned')) : nothing
    }${
      host.mode === 'steps' && tab.completed
        ? marker('✓', host.text('tabsCompleted'))
        : nothing
    }`;
}
