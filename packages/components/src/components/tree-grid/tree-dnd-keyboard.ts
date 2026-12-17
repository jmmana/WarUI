import type { TreeMoveResult, TreeDropPosition } from './tree-dnd-types.js';
import type { TreeNode } from './tree-model.js';
import { TreeDndPointer } from './tree-dnd-pointer.js';

/** Keyboard move mode and key bindings. */
export abstract class TreeDndKeyboard extends TreeDndPointer {
  // ------------------------------------------------------------- keyboard

  protected binding(
    name: 'enter' | 'up' | 'down' | 'indent' | 'outdent',
  ): string {
    const d = {
      enter: 'Alt+m',
      up: 'Alt+ArrowUp',
      down: 'Alt+ArrowDown',
      indent: 'Alt+ArrowRight',
      outdent: 'Alt+ArrowLeft',
    };
    return this.g.moveKeyBindings?.[name] ?? d[name];
  }

  protected combo(e: KeyboardEvent): string {
    const mods = [
      e.ctrlKey ? 'Ctrl' : '',
      e.altKey ? 'Alt' : '',
      e.shiftKey ? 'Shift' : '',
      e.metaKey ? 'Meta' : '',
    ].filter(Boolean);
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    return [...mods, key].join('+');
  }

  enterMoveMode(id: string): boolean {
    if (!this.g.keyboardMoveEnabled || (!this.draggable(id) && !this.node(id)))
      return false;
    const ids = this.startIds(id);
    this.moveMode = { ids, targetId: id, position: 'after' };
    this.announce(
      `Move mode. Moving ${this.label(this.node(id)!)}. Use arrow keys, Enter to drop, Escape to cancel.`,
    );
    this.fire('move-mode-change', { active: true, ids });
    this.bump();
    return true;
  }

  exitMoveMode(commit = false): boolean {
    const m = this.moveMode;
    if (!m) return false;
    this.moveMode = undefined;
    this.fire('move-mode-change', {
      active: false,
      ids: m.ids,
      committed: commit,
    });
    if (commit) {
      void this.moveNodes(m.ids, m.targetId, m.position, {
        source: 'keyboard',
      });
    } else {
      this.fire('node-move-cancelled', {
        ids: m.ids,
        source: 'keyboard',
        reason: 'escape',
      });
      this.announce('Move cancelled');
    }
    this.bump();
    return true;
  }

  protected announce(text: string): void {
    this.announcement = text;
    this.bump();
  }

  /** Direct keyboard moves: up, down, indent, outdent. */
  async keyboardMove(
    id: string,
    kind: 'up' | 'down' | 'indent' | 'outdent',
  ): Promise<TreeMoveResult> {
    const n = this.node(id);
    if (!n) return { status: 'rejected', reason: 'notFound', moves: [] };
    const sibs = this.siblings(n.parent);
    const at = sibs.indexOf(n);
    let target: TreeNode | undefined;
    let pos: TreeDropPosition = 'after';
    if (kind === 'up') {
      target = sibs[at - 1];
      pos = 'before';
    } else if (kind === 'down') target = sibs[at + 1];
    else if (kind === 'indent') {
      target = sibs[at - 1];
      pos = 'inside';
    } else {
      target = n.parent;
    }
    if (!target) {
      const reason =
        kind === 'indent'
          ? 'No previous sibling to indent under'
          : 'Cannot move further';
      this.announce(reason);
      return { status: 'rejected', reason, moves: [] };
    }
    const res = await this.moveNodes(this.startIds(id), target.id, pos, {
      source: 'keyboard',
    });
    if (res.status === 'moved') this.refocus(id);
    else if (res.reason) this.announce(res.reason);
    return res;
  }

  onKeydown(event: KeyboardEvent): boolean {
    if (this.onKeydownDrag(event)) return true;
    if (!this.g.keyboardMoveEnabled) return false;
    const t = event.target as HTMLElement;
    const row = t.closest<HTMLElement>('.row[data-key]');
    if (!row || t.closest('input,select,textarea')) return false;
    const id = row.dataset['key']!;
    const combo = this.combo(event);
    const m = this.moveMode;
    if (m) {
      const rows = this.grid.getRows().filter((r) => r.kind === 'node');
      const i = rows.findIndex((r) => r.key === m.targetId);
      const set = (targetId: string, position: TreeDropPosition) => {
        m.targetId = targetId;
        m.position = position;
        const c = this.canMoveNodes(m.ids, targetId, position, 'keyboard');
        const tn = this.node(targetId);
        this.announce(
          `${position} ${tn ? this.label(tn) : targetId}${c.allowed ? '' : `, not allowed: ${c.reason ?? ''}`}`,
        );
      };
      event.preventDefault();
      if (event.key === 'Escape') this.exitMoveMode(false);
      else if (event.key === 'Enter') this.exitMoveMode(true);
      else if (event.key === 'ArrowUp' && rows[i - 1])
        set(rows[i - 1]!.key, 'before');
      else if (event.key === 'ArrowDown' && rows[i + 1])
        set(rows[i + 1]!.key, 'after');
      else if (event.key === 'ArrowRight') set(m.targetId, 'inside');
      else if (event.key === 'ArrowLeft') set(m.targetId, 'after');
      return true;
    }
    if (combo === this.binding('enter')) {
      event.preventDefault();
      return this.enterMoveMode(id);
    }
    for (const kind of ['up', 'down', 'indent', 'outdent'] as const)
      if (combo === this.binding(kind)) {
        event.preventDefault();
        void this.keyboardMove(id, kind);
        return true;
      }
    return false;
  }
}
