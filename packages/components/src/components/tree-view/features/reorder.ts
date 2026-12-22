/** Moving nodes by dragging, or with Alt and the arrow keys (`reorderable`). */
import { css, type ReactiveController } from 'lit';
import { TreeModel } from '../../tree-grid/tree-model.js';
import type { TreeNode } from '../tree-view-data.js';
import type { TreeViewHost } from '../tree-view-host.js';
import type { WarTreeMove } from '../tree-view-types.js';

export const styles = css`
  .row[data-drop='before'] {
    box-shadow: inset 0 2px 0 var(--war-color-primary);
  }
  .row[data-drop='after'] {
    box-shadow: inset 0 -2px 0 var(--war-color-primary);
  }
  .row[data-drop='inside'] {
    outline: 2px dashed var(--war-color-primary);
    outline-offset: -2px;
  }
`;

type Place = 'before' | 'after' | 'inside';

/** How long a node must be hovered while dragging before it opens. */
const OPEN_DELAY = 700;

class Reorder implements ReactiveController {
  #dragged: string | undefined;
  #marked: HTMLElement | undefined;
  #timer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly host: TreeViewHost) {}

  readonly #listeners: Record<string, (event: Event) => void> = {
    keydown: (event) => this.#handleKey(event as KeyboardEvent),
    dragstart: (event) => this.#handleDragStart(event as DragEvent),
    dragover: (event) => this.#handleDragOver(event as DragEvent),
    drop: (event) => this.#handleDrop(event as DragEvent),
    dragend: () => this.#handleDragEnd(),
  };

  hostConnected(): void {
    this.hostUpdated();
  }

  hostUpdated(): void {
    for (const [type, listener] of Object.entries(this.#listeners))
      this.host.shadowRoot?.addEventListener(type, listener);
  }

  hostDisconnected(): void {
    this.#handleDragEnd();
  }

  #getRowNode(event: Event): [HTMLElement, TreeNode] | undefined {
    const row = (event.target as Element).closest?.<HTMLElement>('.row');
    const node = row && this.host.data.model.getNode(row.dataset.key!);
    return node ? [row, node] : undefined;
  }

  #getSiblings(parent: TreeNode | undefined): readonly TreeNode[] {
    return parent ? parent.children : this.host.data.model.roots;
  }

  /** The move that puts `node` at `place` of `target`, if it is possible. */
  #getMove(
    node: TreeNode,
    target: TreeNode,
    place: Place,
  ): WarTreeMove | undefined {
    const { data } = this.host;
    for (let at: TreeNode | undefined = target; at; at = at.parent)
      if (at === node) return undefined;
    const parent = place === 'inside' ? target : target.parent;
    // Children that are not loaded yet would be lost behind the new one.
    if (parent && (data.model.isLazy(parent) || data.isDisabled(parent)))
      return undefined;
    const list = this.#getSiblings(parent).filter((other) => other !== node);
    const index =
      place === 'inside'
        ? list.length
        : list.indexOf(target) + (place === 'after' ? 1 : 0);
    const move = {
      key: node.id,
      item: data.item(node),
      parentKey: parent?.id ?? null,
      index,
    };
    return this.host.canDrop?.(move) === false ? undefined : move;
  }

  /** Reports a move and, unless canceled, makes it in the data. */
  #applyMove(move: WarTreeMove): void {
    const { host } = this;
    const { model } = host.data;
    if (!host.emitEvent('node-move', move, true)) return;
    TreeModel.upgrade(model).applyTransaction({
      move: [{ id: move.key, newParentId: move.parentKey, index: move.index }],
    });
    const parent = move.parentKey ? model.getNode(move.parentKey) : undefined;
    if (parent) host.expand(parent.id);
    host.focusKey(move.key);
    host.announce(
      host.message('treeView.moved', {
        label: host.data.label(model.getNode(move.key)!),
        parent: parent
          ? host.data.label(parent)
          : host.message('treeView.topLevel'),
        position: move.index + 1,
        size: this.#getSiblings(parent).length,
      }),
    );
  }

  /** Alt+Up and Down reorder; Alt+Right and Left change the level. */
  #handleKey(event: KeyboardEvent): void {
    const found = this.#getRowNode(event);
    if (!event.altKey || !found || !this.host.reorderable) return;
    const [, node] = found;
    if (this.host.disabled || this.host.data.isDisabled(node)) return;
    const list = this.#getSiblings(node.parent);
    const index = list.indexOf(node);
    const rtl = getComputedStyle(this.host).direction === 'rtl';
    const steps: Record<string, [TreeNode | undefined, Place]> = {
      ArrowUp: [list[index - 1], 'before'],
      ArrowDown: [list[index + 1], 'after'],
      [rtl ? 'ArrowLeft' : 'ArrowRight']: [list[index - 1], 'inside'],
      [rtl ? 'ArrowRight' : 'ArrowLeft']: [node.parent, 'after'],
    };
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    const move = step[0] && this.#getMove(node, step[0], step[1]);
    if (move) this.#applyMove(move);
  }

  #handleDragStart(event: DragEvent): void {
    const found = this.#getRowNode(event);
    if (!found || !this.host.reorderable) return;
    this.#dragged = found[1].id;
    event.dataTransfer?.setData('text/plain', this.host.data.label(found[1]));
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
  }

  /** The top and bottom quarters drop beside a node, the middle inside it. */
  #getPlace(row: HTMLElement, y: number): Place {
    const box = row.getBoundingClientRect();
    const ratio = (y - box.top) / (box.height || 1);
    return ratio < 0.25 ? 'before' : ratio > 0.75 ? 'after' : 'inside';
  }

  #getDropPlan(event: DragEvent) {
    const found = this.#getRowNode(event);
    const node =
      this.#dragged === undefined
        ? undefined
        : this.host.data.model.getNode(this.#dragged);
    if (!found || !node) return undefined;
    const [row, target] = found;
    const place = this.#getPlace(row, event.clientY);
    const move = this.#getMove(node, target, place);
    return move && { move, row, target, place };
  }

  #handleDragOver(event: DragEvent): void {
    const plan = this.#getDropPlan(event);
    if (!plan) return this.#setDropMark(undefined);
    event.preventDefault();
    if (plan.row === this.#marked && plan.row.dataset.drop === plan.place)
      return;
    this.#setDropMark(plan.row, plan.place);
    const { target, place } = plan;
    if (place === 'inside' && !this.host.data.model.expanded.has(target.id))
      this.#timer = setTimeout(() => this.host.expand(target.id), OPEN_DELAY);
  }

  #setDropMark(row: HTMLElement | undefined, place?: Place): void {
    clearTimeout(this.#timer);
    this.#marked?.removeAttribute('data-drop');
    this.#marked = row;
    if (row && place) row.dataset.drop = place;
  }

  #handleDrop(event: DragEvent): void {
    const plan = this.#getDropPlan(event);
    this.#handleDragEnd();
    if (!plan) return;
    event.preventDefault();
    this.#applyMove(plan.move);
  }

  #handleDragEnd(): void {
    this.#setDropMark(undefined);
    this.#dragged = undefined;
  }
}

/** Creates the moving behaviour of one tree. */
export function createController(host: TreeViewHost): ReactiveController {
  return new Reorder(host);
}
