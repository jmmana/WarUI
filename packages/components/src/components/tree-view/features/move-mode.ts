/** Moving nodes with taps or keys alone, without any drag (`move-mode`). */
import type { ReactiveController } from 'lit';
import type { TreeNode } from '../tree-view-data.js';
import type { TreeViewHost } from '../tree-view-host.js';
import { renderMoveBar } from '../tree-view-move-bar.js';
import { moveStyles } from '../tree-view-move-styles.js';
import { createMover, type TreeMover } from '../tree-view-mover.js';
import type { WarTreeMovePlace } from '../tree-view-types.js';

export const styles = moveStyles;

const PLACE_NAMES = {
  before: 'Before',
  inside: 'Inside',
  after: 'After',
} as const;

class MoveMode implements ReactiveController {
  /** The keys being carried, in tree order; empty outside a move. */
  #keys: string[] = [];
  #target: string | undefined;
  #place: WarTreeMovePlace = 'inside';
  /** Whether the carried nodes were picked up while `moveMode` was on. */
  #isStartedByMode = false;
  readonly #mover: TreeMover;

  constructor(private readonly host: TreeViewHost) {
    this.#mover = createMover(host);
  }

  readonly #listeners: Record<string, (event: Event) => void> = {
    click: (event) => this.#handleClick(event),
    dblclick: (event) => this.#keys.length && event.stopPropagation(),
    keydown: (event) => this.#handleKey(event as KeyboardEvent),
    focusin: (event) => this.#handleFocus(event),
  };

  hostConnected(): void {
    this.hostUpdated();
  }

  hostUpdated(): void {
    // Capture: a tap or key that serves the move must not select or activate.
    for (const [type, listener] of Object.entries(this.#listeners))
      this.host.shadowRoot?.addEventListener(type, listener, true);
    const gone = this.#keys.some((key) => !this.#getNode(key));
    if (gone || (!this.host.moveMode && this.#isStartedByMode)) this.#setIdle();
    for (const row of this.#getRows()) {
      const key = row.dataset.key!;
      row.toggleAttribute('data-moving', this.#keys.includes(key));
      if (key === this.#target) row.dataset.drop = this.#place;
      else if (this.#keys.length) row.removeAttribute('data-drop');
    }
  }

  #getRows(): HTMLElement[] {
    return [
      ...(this.host.shadowRoot?.querySelectorAll('.row') ?? []),
    ] as HTMLElement[];
  }

  #getNode(key: string | undefined): TreeNode | undefined {
    return key === undefined ? undefined : this.host.data.model.getNode(key);
  }

  #getCurrentKey(): string | undefined {
    return this.host.shadowRoot?.querySelector<HTMLElement>(
      '.row[tabindex="0"]',
    )?.dataset.key;
  }

  #getLabel(key: string): string {
    const node = this.#getNode(key);
    return node ? this.host.data.label(node) : key;
  }

  /** The node, or the whole selection when the node is part of it. */
  #getCarried(node: TreeNode): string[] {
    const selected = new Set(this.host.getSelectedKeys());
    if (this.host.selectionMode !== 'multiple' || !selected.has(node.id))
      return [node.id];
    const keys: string[] = [];
    const visit = (list: readonly TreeNode[]): void => {
      for (const other of list) {
        if (selected.has(other.id) && !this.host.data.isDisabled(other))
          keys.push(other.id);
        // A selected node takes its descendants with it.
        else visit(other.children);
      }
    };
    visit(this.host.data.model.roots);
    return keys;
  }

  /** Picks up a node (the current one by default) and waits for a target. */
  begin(key = this.#getCurrentKey()): boolean {
    const node = this.#getNode(key);
    if (!node || this.host.disabled || this.host.data.isDisabled(node)) {
      this.host.announce(this.host.message('treeView.moveRefused'));
      return false;
    }
    this.#keys = this.#getCarried(node);
    this.#isStartedByMode = this.host.moveMode;
    this.#target = undefined;
    this.host.focusKey(node.id);
    this.host.announce(
      this.#keys.length > 1
        ? this.host.message('treeView.moveStartMany', {
            count: this.#keys.length,
          })
        : this.host.message('treeView.moveStart', {
            label: this.#getLabel(node.id),
          }),
    );
    this.host.requestUpdate();
    return true;
  }

  /** Chooses where the carried nodes would land, and says it. */
  #setTarget(key: string, place?: WarTreeMovePlace): boolean {
    const target = this.#getNode(key);
    let at = target;
    while (at && !this.#keys.includes(at.id)) at = at.parent;
    if (!target || at) {
      this.#target = undefined;
      this.host.requestUpdate();
      return false;
    }
    this.#target = target.id;
    this.#place =
      place ?? (this.host.data.model.isLeafNode(target) ? 'after' : 'inside');
    this.host.announce(
      this.host.message('treeView.moveTarget', {
        place: this.host.message(`treeView.move${PLACE_NAMES[this.#place]}`),
        label: this.#getLabel(target.id),
      }),
    );
    this.host.requestUpdate();
    return true;
  }

  /** Drops the carried nodes. Children of a lazy target are loaded first. */
  async complete(
    targetKey = this.#target,
    place?: WarTreeMovePlace,
  ): Promise<boolean> {
    if (!this.#keys.length || targetKey === undefined) return false;
    if (targetKey !== this.#target || (place && place !== this.#place))
      if (!this.#setTarget(targetKey, place)) return false;
    const { model } = this.host.data;
    const target = this.#getNode(targetKey);
    const landing = this.#place;
    if (!target) return false;
    if (landing === 'inside' && model.isLazy(target))
      await model.loadNode(target);
    const keys = this.#keys;
    let anchor = target;
    let next = landing;
    const moved: string[] = [];
    for (const key of keys) {
      const node = this.#getNode(key);
      const move = node && this.#mover.getMove(node, anchor, next);
      if (!move || !this.#mover.applyMove(move)) continue;
      moved.push(key);
      anchor = this.#getNode(key)!;
      next = 'after';
    }
    if (!moved.length) {
      this.host.announce(this.host.message('treeView.moveRefused'));
      return false;
    }
    this.#setIdle();
    this.host.focusKey(moved[0]!);
    if (keys.length > 1)
      this.host.announce(
        this.host.message('treeView.movedMany', { count: moved.length }),
      );
    return true;
  }

  /** Puts the nodes back: nothing has moved yet. */
  cancel(): void {
    const [first] = this.#keys;
    if (first === undefined) return;
    this.#setIdle();
    this.host.focusKey(first);
    this.host.announce(this.host.message('treeView.moveCancelled'));
  }

  #setIdle(): void {
    this.#keys = [];
    this.#target = undefined;
    for (const row of this.#getRows()) {
      row.removeAttribute('data-moving');
      row.removeAttribute('data-drop');
    }
    this.host.requestUpdate();
  }

  #getRowKey(event: Event): string | undefined {
    return (event.target as Element).closest?.<HTMLElement>('.row')?.dataset
      .key;
  }

  /** While carrying, a tap on a row chooses the target; arrows still open. */
  #handleClick(event: Event): void {
    const key = this.#getRowKey(event);
    const target = event.target as Element;
    if (!this.#keys.length || key === undefined) return;
    if (target.closest('[part="expander"], [part="retry"]')) return;
    event.preventDefault();
    event.stopPropagation();
    this.host.focusKey(key);
    if (key !== this.#target) this.#setTarget(key);
  }

  /** Focus moving with the arrows moves the target with it. */
  #handleFocus(event: Event): void {
    const key = this.#getRowKey(event);
    if (this.#keys.length && key !== undefined && key !== this.#target)
      this.#setTarget(key);
  }

  #handleKey(event: KeyboardEvent): void {
    const key = this.#getRowKey(event);
    if (!this.#keys.length) {
      if (event.key !== 'Enter' || !this.host.moveMode || key === undefined)
        return;
      this.#handleTaken(event);
      this.begin(key);
      return;
    }
    if (event.key === 'Escape' || event.key === 'Backspace') {
      this.#handleTaken(event);
      this.cancel();
    } else if (key !== undefined) this.#handleRowKey(event, key);
  }

  /** Enter drops, Shift and an arrow choose before, inside or after. */
  #handleRowKey(event: KeyboardEvent, key: string): void {
    const rtl = getComputedStyle(this.host).direction === 'rtl';
    const places: Record<string, WarTreeMovePlace> = {
      ArrowUp: 'before',
      ArrowDown: 'after',
      [rtl ? 'ArrowLeft' : 'ArrowRight']: 'inside',
    };
    const place = event.shiftKey ? places[event.key] : undefined;
    if (place) {
      this.#handleTaken(event);
      this.#setTarget(key, place);
    } else if (event.key === 'Enter') {
      this.#handleTaken(event);
      void this.complete(this.#target ?? key);
    } else if (event.key === ' ' || event.altKey) this.#handleTaken(event);
  }

  #handleTaken(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
  }

  /** The buttons that do with taps what dragging does. */
  renderBar() {
    return renderMoveBar(this.host, {
      keys: this.#keys,
      target: this.#target,
      place: this.#place,
      begin: () => this.begin(),
      complete: (place) => void this.complete(this.#target, place),
      cancel: () => this.cancel(),
      getLabel: (key) => this.#getLabel(key),
    });
  }
}

/** Creates the move mode of one tree. */
export function createController(host: TreeViewHost): ReactiveController {
  return new MoveMode(host);
}
