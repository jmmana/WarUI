import { html, nothing, type TemplateResult } from 'lit';
import type { DockNode } from '@warlockcode/warui-core/dock/document-area';
import type { WarDockManager } from '../war-dock-manager.js';

interface Internals {
  menuOpen: string;
  tabPosition: string;
  text(key: string): string;
  activatePane(paneId: string): boolean;
  focusTab(paneId: string): void;
  updateComplete: Promise<boolean>;
}

/** The tab overflow menu of a group. */
export function render(
  host: WarDockManager,
  group: DockNode,
): TemplateResult {
  const self = host as unknown as Internals;
  const open = self.menuOpen === group.id;
  const vertical =
    self.tabPosition === 'left' || self.tabPosition === 'right';
  void vertical;
  return html`<button
      type="button"
      class="tool"
      part="overflow"
      aria-haspopup="menu"
      aria-expanded=${open ? 'true' : 'false'}
      aria-label=${self.text('dockManagerOverflow')}
      @click=${() => {
        self.menuOpen = open ? '' : (group.id ?? '');
      }}
      @keydown=${(e: KeyboardEvent) => {
        if (e.key === 'Escape') self.menuOpen = '';
      }}
    >
      ▾
    </button>
    ${
      open
        ? html`<ul class="menu" role="menu" part="menu">
            ${(group.panes ?? []).map(
              (pane) =>
                html`<li role="none">
                  <button
                    type="button"
                    role="menuitem"
                    aria-current=${group.activePaneId === pane.id ? 'true' : 'false'}
                    @click=${() => {
                      self.menuOpen = '';
                      self.activatePane(pane.id);
                      void self.updateComplete.then(() =>
                        self.focusTab(pane.id),
                      );
                    }}
                  >
                    ${String(pane.title ?? pane.id)}
                  </button>
                </li>`,
            )}
          </ul>`
        : nothing
    }`;
}
