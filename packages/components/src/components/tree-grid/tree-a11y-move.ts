import { nodeState, type TreeNode } from './tree-model.js';
import { TreeA11yInteraction } from './tree-a11y-interaction.js';

/** Keyboard row moves and their announcements. */
export abstract class TreeA11yMove extends TreeA11yInteraction {
  // --------------------------------------------------------- reorder (F18)

  getMoveAvailability(
    id: string,
    action: 'up' | 'down' | 'indent' | 'outdent',
  ): { enabled: boolean; reason?: string } {
    const node = this.grid.getNodeById(id);
    if (!node) return { enabled: false, reason: 'unknown row' };
    const parent = nodeState(node).parent;
    const sibs = parent ? parent.children : this.grid.getRootNodes();
    const i = sibs.findIndex((s) => s.id === id);
    if (action === 'indent' && i <= 0)
      return { enabled: false, reason: this.msg('noPreviousSibling') };
    if (action === 'outdent' && !parent)
      return { enabled: false, reason: this.msg('alreadyRoot') };
    if (action === 'up' && i <= 0)
      return { enabled: false, reason: this.msg('noPreviousSibling') };
    if (action === 'down' && i >= sibs.length - 1)
      return { enabled: false, reason: 'last sibling' };
    return { enabled: true };
  }

  moveRow(
    id: string,
    targetId: string,
    position: 'before' | 'after' | 'inside' = 'inside',
  ): boolean {
    const node = this.grid.getNodeById(id);
    const target = this.grid.getNodeById(targetId);
    if (
      !node ||
      !target ||
      id === targetId ||
      this.grid.isDescendantOf(targetId, id)
    )
      return false;
    const { parentId, index } = this.dropPlacement(id, target, position);
    const r = this.grid.applyTransaction({
      move: [
        {
          id,
          newParentId: parentId,
          ...(index !== undefined ? { index } : {}),
        },
      ],
    });
    const ok = r.moved.length > 0;
    if (ok) this.announceMoved(id);
    return ok;
  }

  /** New parent and index for dropping a row relative to a target row. */
  protected dropPlacement(
    id: string,
    target: TreeNode,
    position: 'before' | 'after' | 'inside',
  ): { parentId: string | null; index: number | undefined } {
    if (position === 'inside')
      return { parentId: target.id, index: target.children.length };
    const tp = nodeState(target).parent;
    const sibs = tp ? tp.children : this.grid.getRootNodes();
    let index =
      sibs.findIndex((s) => s.id === target.id) +
      (position === 'after' ? 1 : 0);
    const cur = sibs.findIndex((s) => s.id === id);
    if (cur >= 0 && cur < index) index--;
    return { parentId: tp?.id ?? null, index };
  }

  /** Announces the new position of a moved row among its siblings. */
  protected announceMoved(id: string): void {
    const moved = this.grid.getNodeById(id)!;
    const p = nodeState(moved).parent;
    const sibs = p ? p.children : this.grid.getRootNodes();
    this.announce(
      'moved',
      {
        label: this.labelOf(id),
        position: sibs.findIndex((s) => s.id === id) + 1,
        size: sibs.length,
      },
      'move',
    );
  }

  protected keyboardReorder(
    event: KeyboardEvent,
    combo: string,
    id: string,
  ): boolean {
    const map: [string, 'up' | 'down' | 'indent' | 'outdent'][] = [
      ['moveUp', 'up'],
      ['moveDown', 'down'],
      ['indent', 'indent'],
      ['outdent', 'outdent'],
    ];
    for (const [action, kind] of map) {
      if (!this.binding(action).includes(combo)) continue;
      const avail = this.getMoveAvailability(id, kind);
      if (!avail.enabled) {
        this.announce(
          'moveBlocked',
          { label: this.labelOf(id), reason: avail.reason ?? '' },
          'move',
        );
        return true;
      }
      const node = this.grid.getNodeById(id)!;
      const parent = nodeState(node).parent;
      const sibs = parent ? parent.children : this.grid.getRootNodes();
      const i = sibs.findIndex((s) => s.id === id);
      if (kind === 'up') this.moveRow(id, sibs[i - 1]!.id, 'before');
      else if (kind === 'down') this.moveRow(id, sibs[i + 1]!.id, 'after');
      else if (kind === 'indent') this.moveRow(id, sibs[i - 1]!.id, 'inside');
      else this.moveRow(id, parent!.id, 'after');
      void event;
      return true;
    }
    return false;
  }
}
