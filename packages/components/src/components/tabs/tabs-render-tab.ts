import { formatCount } from '@warlockcode/warui-core/i18n/formatters';
import { html, nothing } from 'lit';
import type { Tab } from './tabs-types.js';
import type { TabsHost } from './tabs-host.js';
import type { WarTabs } from './war-tabs.js';

/** Executes renderContent for WarTabs. */
export function renderContent(host: TabsHost, tab: Tab, selected: boolean) {
  if (host.tabTemplate) {
    try {
      return host.tabTemplate(tab, { selected });
    } catch (error) {
      host.report('tabTemplate', error);
    }
  }
  const iconOnly = tab.iconOnly || (host.collapsed && host.vertical);
  const errors = host.errorCount(tab.value);
  const modified = tab.modified || host.dirty.includes(tab.value);
  const locked =
    !!tab.permission && !host.permissions.includes(tab.permission);
  const marker = (symbol: string, text: string) =>
    html`<span class="marker" aria-hidden="true">${symbol}</span
      ><span class="sr">${text}</span>`;
  const count = typeof tab.badge === 'number' ? tab.badge : undefined;
  return html`${
      tab.avatar
        ? html`<img class="avatar" src=${tab.avatar} alt="" />`
        : nothing
    }${
      tab.icon
        ? html`<span class="icon" aria-hidden="true">${tab.icon}</span>`
        : nothing
    }<span class=${iconOnly ? 'sr' : 'text'}
      ><bdi>${host.shortLabel(tab.label)}</bdi></span
    >${host.meta(tab).map((part) => html`<small><bdi>${part}</bdi></small>`)}${
      tab.badge !== undefined
        ? html`<span class="badge" aria-hidden="true"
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
            >`
        : nothing
    }${tab.dot ? marker('●', host.text('tabsUnread', { count: 1 })) : nothing}${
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

/** Executes renderTab for WarTabs. */
export function renderTab(host: TabsHost, tab: Tab, index: number, total: number, current: string) {
  const selected = tab.value === current;
  const stop = host.focused || current;
  const disabled = !!tab.disabled || !host.reachable(tab.value);
  const hardDisabled = disabled && !host.focusDisabled && !tab.reason;
  const group = host.groups.find((entry) => entry.id === tab.group);
  const tip = tab.tooltip ?? tab.reason ?? (tab.iconOnly ? tab.label : '');
  const description = tab.description ?? tab.reason;
  const state = [
    selected ? 'selected' : '',
    disabled ? 'disabled' : '',
    tab.loading ? 'loading' : '',
    tab.error ? 'error' : '',
    tab.modified ? 'modified' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const classes = `tab icon-${host.iconPosition}`;
  const part = selected ? 'tab selected' : 'tab';
  const over = () => {
    host.tip = tip ? tab.value : '';
    if (host.preload === 'hover') host.prepare(tab.value);
  };
  const content =
    host.editing === tab.value
      ? html`<input
          class="rename"
          aria-label=${host.text('tabsRename')}
          .value=${tab.label}
          @keydown=${(event: KeyboardEvent) => {
            event.stopPropagation();
            const input = event.target as HTMLInputElement;
            if (event.key === 'Enter') host.finishRename(input.value);
            else if (event.key === 'Escape') host.finishRename();
          }}
          @blur=${(event: Event) =>
            host.finishRename((event.target as HTMLInputElement).value)}
        />`
      : host.renderContent(tab, selected);
  const node =
    tab.href && !disabled
      ? html`<a
          class=${classes}
          part=${part}
          role="tab"
          id="tab-${index}"
          href=${tab.href}
          data-value=${tab.value}
          data-state=${state}
          aria-selected=${selected}
          aria-current=${selected ? 'page' : nothing}
          aria-controls="panel-${index}"
          tabindex=${tab.value === stop ? '0' : '-1'}
          @click=${(event: MouseEvent) => host.onClick(event, tab)}
          >${content}</a
        >`
      : html`<button
          type="button"
          class=${classes}
          part=${part}
          role="tab"
          id="tab-${index}"
          data-value=${tab.value}
          data-state=${state}
          data-testid=${host.testIds ? `war-tab-${tab.value}` : nothing}
          aria-selected=${selected ? 'true' : 'false'}
          aria-controls="panel-${index}"
          aria-posinset=${index + 1}
          aria-setsize=${total}
          aria-disabled=${disabled ? 'true' : nothing}
          aria-label=${tab.iconOnly ? host.pseudo(tab.label) : nothing}
          aria-describedby=${description ? `description-${index}` : nothing}
          aria-description=${group ? group.label : nothing}
          aria-keyshortcuts=${
            host.shortcuts && index < 9 ? `Alt+${index + 1}` : nothing
          }
          title=${host.longPress ? host.text('tabsHint') : nothing}
          tabindex=${tab.value === stop ? '0' : '-1'}
          ?disabled=${hardDisabled}
          @click=${(event: MouseEvent) => host.onClick(event, tab)}
          @dblclick=${() => {
            if (host.renamable) host.editing = tab.value;
          }}
          @focus=${over}
          @pointerenter=${over}
          @pointerleave=${() => (host.tip = '')}
          @pointerdown=${(event: PointerEvent) =>
            host.press(tab.value, event)}
          @pointerup=${host.release}
          @pointercancel=${host.release}
        >
          ${content}
        </button>`;
  const position = host.groups.findIndex((entry) => entry.id === tab.group);
  return html`<div
    class="item anchor ${group ? 'grouped' : ''} ${
      host.animateChanges && host.added.has(tab.value) ? 'new' : ''
    }"
    role="presentation"
    data-item=${tab.value}
    data-color=${group ? (group.color ?? position + 1) : nothing}
    draggable=${
      host.reorderable || host.workspace || host.detachable ? 'true' : 'false'
    }
    @dragstart=${() => (host.dragged = tab.value)}
    @dragend=${(event: DragEvent) => {
      // Dropped outside every tab: the user dragged it out.
      if (host.detachable && event.dataTransfer?.dropEffect === 'none')
        host.detach(tab.value);
    }}
    @dragover=${(event: Event) => event.preventDefault()}
    @drop=${(event: Event) => {
      event.preventDefault();
      if (host.dragged)
        host.move(host.dragged, host.indexIn(host.raw(), tab.value));
      host.dragged = '';
    }}
    @contextmenu=${(event: Event) => {
      if (!host.contextMenu) return;
      event.preventDefault();
      host.openMenu(tab.value);
    }}
  >
    ${node}${
      (host.closable || host.workspace || tab.closable) &&
      tab.closable !== false &&
      !tab.pinned
        ? html`<button
            type="button"
            class="tool close"
            tabindex="-1"
            aria-label=${host.text('tabsClose', { label: tab.label })}
            @click=${() => void host.close(tab.value)}
          >
            ×
          </button>`
        : nothing
    }${
      description
        ? html`<span class="sr" id="description-${index}"
            >${description}</span
          >`
        : nothing
    }${
      host.tip === tab.value
        ? html`<span class="popup tip" role="tooltip" part="tooltip"
            ><slot name="tooltip">${tip}</slot></span
          >`
        : nothing
    }
  </div>`;
}
