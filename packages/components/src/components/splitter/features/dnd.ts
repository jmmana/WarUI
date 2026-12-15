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
      if (from >= 0 && where) dock(host, self.order[from]!, key, where);
      else if (from >= 0) self.movePane(from, self.order.indexOf(key));
      self.requestUpdate();
    },
  };
}

interface Self {
  order: number[];
  closed: Set<number>;
  stacks: number[][];
  floats: Map<number, unknown>;
  items: unknown[];
  checkpoint(): void;
  leaveStack(key: number): void;
  setLayout(layout: { order?: number[]; hidden?: number[] }): boolean;
  send(name: string, detail: unknown): boolean;
  speak(text: string): void;
  paneName(key: number): string;
  text(key: string, values?: Record<string, unknown>): string;
  requestUpdate(): void;
}

/**
 * Docks `key` on `target`. `start` and `end` put it before or after the
 * target as its own pane, `tab` stacks it behind the target.
 */
export function dock(
  host: WarSplitter,
  key: number,
  target: number,
  zone: Zone,
): boolean {
  const self = host as unknown as Self;
  if (key === target || !self.items[key] || !self.items[target]) return false;
  self.floats.delete(key);
  let done: boolean;
  if (zone === 'tab') {
    self.checkpoint();
    const group = self.stacks.find((g) => g.includes(target)) ?? [target];
    if (!self.stacks.includes(group)) self.stacks.push(group);
    for (const other of self.stacks)
      if (other !== group && other.includes(key))
        other.splice(other.indexOf(key), 1);
    if (!group.includes(key)) group.push(key);
    done = self.setLayout({
      hidden: [
        ...[...self.closed].filter((k) => !group.includes(k)),
        ...group.filter((k) => k !== target),
      ],
    });
  } else {
    self.leaveStack(key);
    const rest = self.order.filter((k) => k !== key);
    const to = rest.indexOf(target) + (zone === 'end' ? 1 : 0);
    self.checkpoint();
    const order = [...rest];
    order.splice(to, 0, key);
    done = self.setLayout({
      order,
      hidden: [...self.closed].filter((k) => k !== key),
    });
  }
  if (done) {
    self.send('dock', { pane: key, target, zone, order: [...self.order] });
    self.speak(
      self.text('splitterDocked', {
        name: self.paneName(key),
        target: self.paneName(target),
      }),
    );
  }
  self.requestUpdate();
  return done;
}
