import type { WarSplitter } from '../war-splitter.js';

type Zone = 'start' | 'end' | 'tab';

interface Internals {
  dockable: boolean;
  rearrange: boolean;
  dragged: number;
  order: number[];
  zone: { key: number; zone: Zone } | null;
  currentOrientation: string;
  requestUpdate(): void;
  dock(key: number, target: number, zone: Zone): boolean;
  movePane(from: number, to: number): boolean;
}

/** Where on `target` a drop at `point` lands: an edge splits, the middle tabs. */
function zoneAt(
  self: Internals,
  target: HTMLElement,
  event: DragEvent,
): 'start' | 'end' | 'tab' {
  const box = target.getBoundingClientRect();
  const vertical = self.currentOrientation === 'vertical';
  const at = vertical
    ? (event.clientY - box.top) / (box.height || 1)
    : (event.clientX - box.left) / (box.width || 1);
  return at < 0.25 ? 'start' : at > 0.75 ? 'end' : 'tab';
}

/** The drag and drop listeners of one pane: rearranging and docking. */
export function handlers(host: WarSplitter, key: number) {
  const self = host as unknown as Internals;
  return {
    dragover: (event: DragEvent) => {
      if (self.dockable && self.dragged >= 0) {
        event.preventDefault();
        const zone = zoneAt(self, event.currentTarget as HTMLElement, event);
        if (self.zone?.key !== key || self.zone.zone !== zone) {
          self.zone = { key, zone };
          self.requestUpdate();
        }
      } else if (self.rearrange && self.dragged >= 0) event.preventDefault();
    },
    dragleave: () => {
      if (self.zone?.key === key) {
        self.zone = null;
        self.requestUpdate();
      }
    },
    drop: (event: DragEvent) => {
      event.preventDefault();
      const from = self.dragged;
      const where = self.dockable
        ? zoneAt(self, event.currentTarget as HTMLElement, event)
        : null;
      self.dragged = -1;
      self.zone = null;
      if (from >= 0 && where) self.dock(self.order[from]!, key, where);
      else if (from >= 0) self.movePane(from, self.order.indexOf(key));
      self.requestUpdate();
    },
  };
}
