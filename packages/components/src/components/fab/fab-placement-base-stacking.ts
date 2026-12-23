import type { FabPlacement } from './fab-placement-leaf.js';
import { clamp } from '../../base/variants.js';
import { MAX_GROUP_GAP, DEFAULT_GROUP_GAP, computeStackOffsets, computeSnapPoint, parseStoredPoint } from './fab-placement.js';
import { groups, KEY_PATTERN, STORAGE_PREFIX } from './fab-placement-base-state.js';
import { FabPlacementVisibilityBase } from './fab-placement-base-visibility.js';


/** Holds the stacking, bounds and stored-position handling of the fab placement controller. */
export abstract class FabPlacementStackingBase extends FabPlacementVisibilityBase {
  // ----- stacking -----

  protected override restackAll(): void {
    if (this.groupName !== this.currentGroup()) this.leaveGroup();
    this.restack();
  }


  protected currentGroup(): string {
    return (this.host.group ?? '').trim();
  }


  protected leaveGroup(): void {
    const set = groups.get(this.groupName);
    set?.delete(this as unknown as FabPlacement);
    if (set?.size === 0) groups.delete(this.groupName);
    const peers = set ? [...set] : [];
    this.groupName = '';
    this.stack = 0;
    for (const peer of peers) peer.restack();
  }


  protected restack(): void {
    const name = this.currentGroup();
    if (name !== this.groupName) {
      this.leaveGroup();
      this.groupName = name;
      if (name) {
        const set = groups.get(name) ?? new Set<FabPlacement>();
        set.add(this as unknown as FabPlacement);
        groups.set(name, set);
      }
    }
    if (!name || !this.connected) return;
    const position = this.effective.position;
    const members = [...(groups.get(name) ?? [])]
      .filter(
        (member) => member.effective.position === position && member.shown,
      )
      .sort(
        (a, b) =>
          b.host.priority - a.host.priority ||
          (a.host.compareDocumentPosition(b.host) &
          Node.DOCUMENT_POSITION_FOLLOWING
            ? -1
            : 1),
      );
    const gap = clamp(this.host.groupGap, 0, MAX_GROUP_GAP, DEFAULT_GROUP_GAP);
    const offsets = computeStackOffsets(
      members.map((member) => ({
        priority: member.host.priority,
        height:
          member.host.getBoundingClientRect().height ||
          member.host.offsetHeight,
      })),
      gap,
    );
    for (const peer of groups.get(name) ?? []) {
      const index = members.indexOf(peer);
      const next = index < 0 ? 0 : (offsets[index] ?? 0);
      if (peer.stack !== next) {
        peer.stack = next;
        peer.apply();
      }
    }
  }


  // ----- dragging -----

  protected area(): { width: number; height: number; left: number; top: number } {
    const view = this.view as Window;
    const parent = this.host.offsetParent;
    if (this.host.mode === 'anchored' && parent) {
      const rect = parent.getBoundingClientRect();
      return {
        width: rect.width,
        height: rect.height,
        left: rect.left,
        top: rect.top,
      };
    }
    return {
      width: view.innerWidth,
      height: view.innerHeight,
      left: 0,
      top: 0,
    };
  }


  protected bounds() {
    const own = this.host.getBoundingClientRect();
    const area = this.area();
    return {
      area,
      own,
      free: {
        width: area.width - own.width,
        height: area.height - own.height,
        margin: this.effective.offset,
      },
    };
  }


  protected override clampDrag(): void {
    if (!this.drag || !this.view) return;
    const { free } = this.bounds();
    const next = computeSnapPoint(this.drag, free, 'none');
    if (next.x !== this.drag.x || next.y !== this.drag.y) this.drag = next;
  }


  protected storageKey(): string | undefined {
    const key = this.host.persistKey;
    return typeof key === 'string' && KEY_PATTERN.test(key)
      ? `${STORAGE_PREFIX}${key}`
      : undefined;
  }


  protected restore(): void {
    if (this.restored || !this.host.movable || !this.view) return;
    this.restored = true;
    const key = this.storageKey();
    if (!key || !this.effective.position) return;
    let stored: string | null = null;
    try {
      stored = this.view.localStorage.getItem(key);
    } catch {
      return;
    }
    const ratio = parseStoredPoint(stored);
    if (!ratio) return;
    const { free } = this.bounds();
    const spanX = Math.max(0, free.width - 2 * free.margin.x);
    const spanY = Math.max(0, free.height - 2 * free.margin.y);
    this.drag = {
      x: free.margin.x + ratio.x * spanX,
      y: free.margin.y + ratio.y * spanY,
    };
    this.apply();
  }


  protected persist(): void {
    const key = this.storageKey();
    if (!key || !this.drag || !this.view) return;
    const { free } = this.bounds();
    const spanX = Math.max(1, free.width - 2 * free.margin.x);
    const spanY = Math.max(1, free.height - 2 * free.margin.y);
    const value = {
      x: clamp((this.drag.x - free.margin.x) / spanX, 0, 1),
      y: clamp((this.drag.y - free.margin.y) / spanY, 0, 1),
    };
    try {
      this.view.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage may be unavailable; the position is still kept for this page.
    }
  }
}
