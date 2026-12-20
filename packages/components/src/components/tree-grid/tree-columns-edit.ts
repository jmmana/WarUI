import { type TreePinInput, pinSide, type TreeColumnDef } from './tree-columns-types.js';
import { norm } from './tree-columns-state-types.js';
import type { TreeColumns } from './tree-columns.js';
import { TreeColumnsValues } from './tree-columns-values.js';

/** Moving, pinning, hiding and grouping columns, and responsive hiding. */
export abstract class TreeColumnsEdit extends TreeColumnsValues {
  // ------------------------------------------------------- order / pinning

  canMove(id: string): boolean {
    const d = this.byId.get(id);
    return !!d && d.reorderable !== false && !d.lockPosition;
  }


  /** Moves a column or a group to an index among its siblings. */
  move(id: string, to: number): boolean {
    if (!this.canMove(id)) return false;
    const siblings = this.siblingIds(id);
    const from = siblings.indexOf(id);
    if (from < 0) return false;
    const target = Math.max(0, Math.min(siblings.length - 1, to));
    const locked = siblings[target] && !this.canMove(siblings[target]);
    if (locked || target === from) return false;
    const next = siblings.filter((x) => x !== id);
    next.splice(target, 0, id);
    const rest = this.order.filter((x) => !siblings.includes(x));
    this.order = [...rest, ...next];
    this.host.emit('column-reorder', { id, from, to: target });
    this.stateChanged();
    this.host.changed();
    return true;
  }


  siblingIds(id: string): string[] {
    const parent = this.parents.get(id);
    const list = parent?.children ?? this.defs;
    return this.ordered(list).map((d, i) => this.idOf(d, i));
  }


  pin(id: string, input: TreePinInput = 'left'): void {
    const side = pinSide(input) ?? 'left';
    this.pins.set(id, side);
    this.enforcePinLimit(1e9);
    this.host.emit('column-pinned', { id, pinned: side });
    this.stateChanged();
    this.host.changed();
  }

  unpin(id: string): void {
    this.pins.set(id, null);
    this.host.emit('column-pinned', { id, pinned: null });
    this.stateChanged();
    this.host.changed();
  }

  /** Releases the last pin while the pinned columns are wider than allowed. */
  enforcePinLimit(container: number): void {
    const widths = this.layout(container).widths;
    for (;;) {
      const pinned = this.leaves().filter((l) => this.pinOf(l.id));
      const sum = pinned.reduce((a, l) => a + (widths.get(l.id) ?? 0), 0);
      if (sum <= this.maxPinnedWidth || !pinned.length) return;
      const last = [...pinned].sort(
        (a, b) => (a.def.priority ?? 0) - (b.def.priority ?? 0),
      )[0]!;
      this.host.warn(
        `pinned columns exceed maxPinnedWidth; "${last.id}" is released.`,
      );
      this.pins.set(last.id, null);
    }
  }


  // ------------------------------------------------------------ visibility

  isVisible(id: string): boolean {
    return !this.isHidden(id);
  }

  /** Returns false when hiding would remove the last visible column. */
  setVisible(id: string, visible: boolean): boolean {
    const def = this.byId.get(id);
    if (!def) return false;
    const ids = def.children ? this.leavesUnder(def) : [id];
    if (!visible) {
      if (def.hideable === false) return false;
      const left = this.leaves().filter((l) => !ids.includes(l.id));
      if (!left.length) return false;
    }
    for (const x of ids) {
      if (visible) {
        this.hiddenUser.delete(x);
        if (this.byId.get(x)?.hidden) this.shown.add(x);
      } else {
        this.hiddenUser.add(x);
        this.shown.delete(x);
      }
      this.host.emit('column-visibility-change', { id: x, visible });
    }
    this.stateChanged();
    this.host.changed();
    return true;
  }


  groupState(id: string): 'all' | 'some' | 'none' {
    const def = this.byId.get(id);
    if (!def) return 'none';
    const ids = def.children ? this.leavesUnder(def) : [id];
    const on = ids.filter(
      (x) => !this.isHidden(x) || this.hiddenByGroup(x),
    ).length;
    const visible = ids.filter((x) => !this.isHidden(x)).length;
    void on;
    return visible === ids.length ? 'all' : visible === 0 ? 'none' : 'some';
  }


  /** Chooser rows matching the search, ignoring case and diacritics. */
  chooserItems(query = ''): {
    id: string;
    label: string;
    depth: number;
    state: string;
    group: boolean;
    byGroup: boolean;
  }[] {
    const q = norm(query.trim());
    const out: ReturnType<TreeColumns['chooserItems']> = [];
    const walk = (list: readonly TreeColumnDef[], depth: number) =>
      this.ordered(list).forEach((def, i) => {
        const id = this.idOf(def, i);
        const label = def.header ?? def.field ?? id;
        const kids = def.children;
        const hit = !q || norm(label).includes(q);
        const below = kids
          ? this.leavesUnder(def).some((l) =>
              norm(this.byId.get(l)?.header ?? l).includes(q),
            )
          : false;
        if (hit || below)
          out.push({
            id,
            label,
            depth,
            state: this.groupState(id),
            group: !!kids,
            byGroup: this.hiddenByGroup(id),
          });
        if (kids) walk(kids, depth + 1);
      });
    walk(this.defs, 0);
    return out;
  }


  toggleGroup(id: string): boolean {
    const def = this.byId.get(id);
    if (!def?.collapsible) return false;
    const next = !this.collapsed.has(id);
    if (next) this.collapsed.add(id);
    else this.collapsed.delete(id);
    this.host.emit('column-group-toggle', { id, collapsed: next });
    this.stateChanged();
    this.host.changed();
    return next;
  }


  // ------------------------------------------------------------ responsive

  /** Hides columns in ascending priority until the minimum widths fit. */
  applyResponsive(container: number): string[] {
    if (!this.responsive) {
      if (!this.autoHidden.size) return [];
      this.autoHidden.clear();
      return [];
    }
    const before = new Set(this.autoHidden);
    this.autoHidden.clear();
    const all = this.leaves();
    const byPriority = [...all].sort(
      (a, b) => (a.def.priority ?? 0) - (b.def.priority ?? 0),
    );
    const total = () =>
      this.leaves().reduce((a, l) => {
        const d = this.resolved(l.def);
        return a + (this.sizes.get(l.id) ?? d.width ?? this.minOf(d));
      }, 0);
    for (const leaf of byPriority) {
      if (total() <= container || this.leaves().length <= 1) break;
      this.autoHidden.add(leaf.id);
    }
    const changed = [
      ...[...this.autoHidden].filter((id) => !before.has(id)),
      ...[...before].filter((id) => !this.autoHidden.has(id)),
    ];
    if (changed.length)
      this.host.emit('columns-auto-hidden', {
        ids: changed,
        hidden: [...this.autoHidden],
      });
    return changed;
  }
}
