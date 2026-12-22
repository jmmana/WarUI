/** The toolbar, the folder path and the messages around the content. */
import { html, nothing } from 'lit';
import { nextRovingIndex } from '../../controllers/roving-tabindex.js';
import {
  getFolderCommands,
  getItemCommands,
  handleCommand,
  type FileCommand,
} from './file-manager-commands.js';
import { renderIcon, type FileIconName } from './file-manager-icons.js';
import type { FileManagerState } from './file-manager-state.js';

function handleToolbarKey(event: KeyboardEvent): void {
  const bar = event.currentTarget as HTMLElement;
  const buttons = [...bar.querySelectorAll('button')];
  const index = buttons.indexOf(event.target as HTMLButtonElement);
  if (index < 0) return;
  const next = nextRovingIndex(index, event.key, {
    count: buttons.length,
    columns: buttons.length,
    rtl: bar.matches(':dir(rtl)'),
    isEnabled: (at) => getComputedStyle(buttons[at]!).display !== 'none',
  });
  if (next === index) return;
  event.preventDefault();
  for (const button of buttons) button.tabIndex = -1;
  buttons[next]!.tabIndex = 0;
  buttons[next]!.focus();
}

function renderCommand(
  host: FileManagerState,
  command: FileCommand,
  kind: 'folder' | 'item',
) {
  return html`<button
    type="button"
    part="command"
    class=${kind}
    data-command=${command.id}
    title=${command.label}
    aria-disabled=${command.disabled ? 'true' : nothing}
    tabindex=${command.id === 'up' ? '0' : '-1'}
    @click=${() => {
      if (!command.disabled)
        handleCommand(host, command.id, host.getSelectedItems());
    }}
  >
    ${renderIcon(command.id)}<span class="text">${command.label}</span>
  </button>`;
}

/** An icon button that stays pressed, or says that it opened something. */
function renderToggle(
  command: { id: FileIconName; label: string },
  state: { pressed?: boolean; expanded?: boolean },
  run: () => void,
) {
  const { id, label } = command;
  return html`<button
    type="button"
    part="command"
    class=${`toggle ${id}-toggle`}
    data-command=${id}
    title=${label}
    aria-label=${label}
    aria-pressed=${state.pressed ?? nothing}
    aria-expanded=${state.expanded ?? nothing}
    tabindex="-1"
    @click=${run}
  >
    ${renderIcon(id)}
  </button>`;
}

const renderViewButton = (host: FileManagerState, view: 'list' | 'grid') =>
  renderToggle(
    { id: view, label: host.message(`fileManager.${view}View`) },
    { pressed: host.view === view },
    () => handleCommand(host, view, []),
  );

/** Shows the tree over the content, on screens too narrow to hold both. */
function renderTreeToggle(host: FileManagerState) {
  if (host.hideTree) return nothing;
  const label = host.message('fileManager.folders');
  return renderToggle(
    { id: 'folders', label },
    { expanded: host.isTreeOpen },
    () => void setTreeOpen(host, !host.isTreeOpen),
  );
}

/** Opens or closes the tree of a narrow screen, and moves the focus with it. */
export async function setTreeOpen(
  host: FileManagerState,
  isOpen: boolean,
): Promise<void> {
  host.isTreeOpen = isOpen;
  host.requestUpdate();
  await host.updateComplete;
  const target = isOpen ? 'war-tree-view' : '[data-command="folders"]';
  host.renderRoot.querySelector<HTMLElement>(target)?.focus();
}

const renderDetailsToggle = (host: FileManagerState) =>
  renderToggle(
    { id: 'details', label: host.message('fileManager.details') },
    { pressed: host.details },
    () => {
      host.details = !host.details;
    },
  );

/** The toolbar and the search box. */
export function renderToolbar(host: FileManagerState) {
  const selected = host.getSelectedItems();
  return html`<div class="bar">
    <div
      part="toolbar"
      class="toolbar"
      role="toolbar"
      aria-label=${host.message('fileManager.toolbar')}
      @keydown=${handleToolbarKey}
    >
      ${renderTreeToggle(host)}
      <slot name="toolbar-start"></slot>
      ${getFolderCommands(host).map((c) => renderCommand(host, c, 'folder'))}
      <span class="divider" role="separator"></span>
      ${getItemCommands(host, selected).map((c) =>
        renderCommand(host, c, 'item'),
      )}
      <slot name="toolbar-end"></slot>
      <span class="spacer"></span>
      ${renderViewButton(host, 'list')}${renderViewButton(host, 'grid')}
      ${renderDetailsToggle(host)}
    </div>
    <input
      type="search"
      part="search"
      .value=${host.query}
      placeholder=${host.message('fileManager.search')}
      aria-label=${host.message('fileManager.search')}
      @input=${(event: Event) => {
        event.stopPropagation();
        host.query = (event.target as HTMLInputElement).value;
      }}
      @change=${(event: Event) => event.stopPropagation()}
    />
  </div>`;
}

/** The folders from the root to the one on screen. */
export function renderPath(host: FileManagerState) {
  const root = host.rootLabel || host.message('fileManager.root');
  const steps = [{ id: '', name: root }, ...host.source.path(host.folderId)];
  return html`<nav
    part="breadcrumb"
    class="path"
    aria-label=${host.message('fileManager.path')}
  >
    <ol>
      ${steps.map((step, at) => {
        const isLast = at === steps.length - 1;
        return html`<li>
          ${at ? renderIcon('chevron') : nothing}
          <button
            type="button"
            part="crumb"
            class="link"
            data-folder=${step.id}
            aria-current=${isLast ? 'page' : nothing}
            @click=${() => host.openFolder(step.id)}
          >
            <bdi>${step.name}</bdi>
          </button>
        </li>`;
      })}
    </ol>
  </nav>`;
}

/** A problem, with Retry or Dismiss. */
export function renderNotice(host: FileManagerState) {
  const notice = host.notice;
  if (!notice) return nothing;
  return html`<div part="notice" class="notice" role="alert">
    <span>${host.message(notice.key)}</span>
    ${
      notice.retry
        ? html`<button type="button" part="retry" @click=${notice.retry}>
            ${host.message('fileManager.retry')}
          </button>`
        : html`<button
            type="button"
            class="link"
            @click=${() => {
              host.notice = undefined;
              host.requestUpdate();
            }}
          >
            ${host.message('fileManager.dismiss')}
          </button>`
    }
  </div>`;
}

/** How many items there are and are selected. */
export function renderStatus(host: FileManagerState, count: number) {
  const selected = host.getSelectedItems().length;
  return html`<div part="status" class="status">
    <span>${host.message('fileManager.count', { count })}</span>
    ${
      selected
        ? html`<span
            >${host.message('fileManager.selected', { count: selected })}</span
          >`
        : nothing
    }
  </div>`;
}
