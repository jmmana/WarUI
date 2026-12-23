/** Moving nodes by dragging, or with Alt and the arrow keys (`reorderable`). */
import { css, type ReactiveController } from 'lit';
import type { TreeNode } from '../tree-view-data.js';
import type { TreeViewHost } from '../tree-view-host.js';
import { createMover, type TreeMover } from '../tree-view-mover.js';
import type { WarTreeMovePlace } from '../tree-view-types.js';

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

/** How long a node must be hovered while dragging before it opens. */
const OPEN_DELAY = 700;

class Reorder implements ReactiveController {
  #dragged: string | undefined;
  #marked: HTMLElement | undefined;
  #timer: ReturnType<typeof setTimeout> | undefined;

  readonly #mover: TreeMover;

  constructor(private readonly host: TreeViewHost) {
    this.#mover = createMover(host);
  }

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

  /** Alt+Up and Down reorder; Alt+Right and Left change the level. */
  #handleKey(event: KeyboardEvent): void {
    const found = this.#getRowNode(event);
    if (!event.altKey || !found || !this.host.reorderable) return;
    const [, node] = found;
    if (this.host.disabled || this.host.data.isDisabled(node)) return;
    const list = this.#mover.getSiblings(node.parent);
    const index = list.indexOf(node);
    const rtl = getComputedStyle(this.host).direction === 'rtl';
    const steps: Record<string, [TreeNode | undefined, WarTreeMovePlace]> = {
      ArrowUp: [list[index - 1], 'before'],
      ArrowDown: [list[index + 1], 'after'],
      [rtl ? 'ArrowLeft' : 'ArrowRight']: [list[index - 1], 'inside'],
      [rtl ? 'ArrowRight' : 'ArrowLeft']: [node.parent, 'after'],
    };
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    const move = step[0] && this.#mover.getMove(node, step[0], step[1]);
    if (move) this.#mover.applyMove(move);
  }

  #handleDragStart(event: DragEvent): void {
    const found = this.#getRowNode(event);
    if (!found || !this.host.reorderable) return;
    this.#dragged = found[1].id;
    event.dataTransfer?.setData('text/plain', this.host.data.label(found[1]));
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
  }

  /** The top and bottom quarters drop beside a node, the middle inside it. */
  #getPlace(row: HTMLElement, y: number): WarTreeMovePlace {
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
    const move = this.#mover.getMove(node, target, place);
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

  #setDropMark(row: HTMLElement | undefined, place?: WarTreeMovePlace): void {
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
    this.#mover.applyMove(plan.move);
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
