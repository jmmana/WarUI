import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import {
  bringToFront,
  dockPane,
  getFloating,
} from '@warlockcode/warui-core/dock/floating';
import type { DockLayout } from '@warlockcode/warui-core/dock/layout';
import type { DockNode, DockPane } from '@warlockcode/warui-core/dock/document-area';
import type { WarDockManager } from '../war-dock-manager.js';

interface Internals {
  current: DockLayout | null;
  text(key: string, values?: Record<string, unknown>): string;
  adopt(next: DockLayout, reason: string): void;
  edit(change: (layout: DockLayout) => DockLayout): boolean;
  closePane(paneId: string): boolean;
  renderGroup(group: DockNode, floating?: boolean): unknown;
}

function onFloatPointer(
  self: Internals,
  event: PointerEvent,
  windowId: string,
): void {
  if ((event.target as HTMLElement).closest('button')) return;
  const head = event.currentTarget as HTMLElement;
  head.setPointerCapture?.(event.pointerId);
  const start = { x: event.clientX, y: event.clientY };
  const win = getFloating(self.current as DockLayout).find(
    (w) => w.id === windowId,
  );
  if (!win || !self.current) return;
  const origin = { ...win.bounds };
  self.adopt(bringToFront(self.current, windowId), 'float');
  const move = (e: PointerEvent): void => {
    self.edit((layout) => {
      const target = getFloating(layout).find((w) => w.id === windowId);
      if (target) {
        target.bounds.x = origin.x + (e.clientX - start.x);
        target.bounds.y = origin.y + (e.clientY - start.y);
      }
      return layout;
    });
  };
  const up = (): void => {
    head.removeEventListener('pointermove', move);
    head.removeEventListener('pointerup', up);
  };
  head.addEventListener('pointermove', move);
  head.addEventListener('pointerup', up);
}

/** Floating windows, loaded when the layout has one. */
export function render(host: WarDockManager): unknown {
const self = host as unknown as Internals;
  if (!self.current) return nothing;
  const list = getFloating(self.current);
  if (list.length === 0) return nothing;
  return html`<div class="floats">
    ${list.map((win) => {
      const pane = win.root.panes?.[0];
      const name = String(pane?.title ?? win.id);
      return html`<div
        class="float"
        part="floating"
        role="group"
        aria-label=${self.text('dockManagerFloating', { name })}
        style=${styleMap({
          insetInlineStart: `${win.bounds.x}px`,
          insetBlockStart: `${win.bounds.y}px`,
          inlineSize: `${win.bounds.width}px`,
          blockSize: `${win.bounds.height}px`,
          zIndex: String(win.zIndex),
        })}
      >
        <div
          class="float-head"
          @pointerdown=${(e: PointerEvent) => onFloatPointer(self, e, win.id)}
          @dblclick=${() => redock(self, pane)}
        >
          <span class="title">${name}</span>
          <button
            type="button"
            class="tool"
            aria-label=${self.text('dockManagerFloatClose', { name })}
            @click=${() => pane && self.closePane(pane.id)}
          >
            ×
          </button>
        </div>
        <div class="float-body">${self.renderGroup(win.root, true)}</div>
      </div>`;
    })}
  </div>`;
}

interface DockSelf {
  current: DockLayout | null;
  adopt(next: DockLayout, reason: string): void;
  fire(name: string, detail: unknown): void;
  fail(error: unknown): void;
  firstDockedGroup(): DockNode | undefined;
}

/** Docks a floating pane into a group. */
export function dockFloating(
  host: WarDockManager,
  paneId: string,
  groupId: string,
): boolean {
  const self = host as unknown as DockSelf;
  if (!self.current) return false;
  try {
    self.adopt(dockPane(self.current, paneId, { groupId }), 'dock');
    self.fire('war-pane-float', { paneId, floating: false });
    return true;
  } catch (error) {
    self.fail(error);
    return false;
  }
}

function redock(self: Internals, pane: DockPane | undefined): void {
  const host = self as unknown as WarDockManager;
  const dock = self as unknown as DockSelf;
  if (!pane || !dock.current) return;
  const target = dock.firstDockedGroup();
  if (target?.id) dockFloating(host, pane.id, target.id);
}
