import type { ReactiveController } from 'lit';
import {
  getQueryNode,
  isQueryGroup,
  moveQueryNode,
  stepQueryNode,
  type QueryGroup,
  type QueryMove,
} from '@warlockcode/warui-core/query-builder/api';
import {
  focusNode,
  type EditingHost,
  type QueryPath,
} from './query-builder-editing.js';
import type { WarQueryBuilder } from './war-query-builder.js';

interface Drop {
  readonly box: HTMLElement;
  readonly place: 'before' | 'after' | 'inside';
}

const getPath = (box: HTMLElement): number[] =>
  box.dataset.path ? box.dataset.path.split('.').map(Number) : [];

/** Where a pointer over `box` would drop: beside a rule, or into a group. */
function getDrop(box: HTMLElement, y: number): Drop {
  const rect = box.getBoundingClientRect();
  if (!box.dataset.path) return { box, place: 'inside' };
  const share = (y - rect.top) / (rect.height || 1);
  if (box.classList.contains('group') && share > 0.25 && share < 0.75)
    return { box, place: 'inside' };
  return { box, place: share < 0.5 ? 'before' : 'after' };
}

/** Moves rules and groups with arrow keys on a handle, or by dragging it. */
export class ReorderController implements ReactiveController {
  private stop: (() => void) | undefined;

  constructor(private readonly host: WarQueryBuilder) {}

  hostDisconnected(): void {
    this.stop?.();
  }

  /** An event of a drag handle. */
  handle(event: Event, path: QueryPath, editing: EditingHost): void {
    if (event instanceof KeyboardEvent) {
      const step = event.key === 'ArrowUp' ? -1 : 1;
      const { value, maxDepth } = this.host;
      this.apply(stepQueryNode(value, path, step, maxDepth), editing);
    } else this.handleDrag(event as PointerEvent, path, editing);
  }

  /** Commits a move, keeps focus on the handle and says where it went. */
  private apply(move: QueryMove | undefined, editing: EditingHost): void {
    if (!move) return editing.announce(editing.text('queryBuilderCannotMove'));
    if (!editing.commit(move.query, 'move', move.path)) return;
    const parent = move.path.slice(0, -1);
    const group = getQueryNode(move.query, parent) as QueryGroup;
    editing.announce(
      editing.text('queryBuilderMoved', {
        index: move.path[move.path.length - 1]! + 1,
        total: group.items.length,
        level: move.path.length,
      }),
    );
    void focusNode(this.host, move.path, 'handle');
  }

  /** The node under the pointer that is not part of the dragged one. */
  private getDropTarget(
    event: PointerEvent,
    source: Element,
  ): Drop | undefined {
    const root = this.host.renderRoot as ShadowRoot;
    const box = root
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLElement>('[data-path]');
    if (!box || source.contains(box)) return undefined;
    return getDrop(box, event.clientY);
  }

  private handleDrag(
    start: PointerEvent,
    path: QueryPath,
    editing: EditingHost,
  ): void {
    if (start.button !== 0) return;
    this.stop?.();
    const source = (start.target as Element).closest<HTMLElement>(
      '[data-path]',
    )!;
    let drop: Drop | undefined;
    const mark = (next: Drop | undefined) => {
      drop?.box.removeAttribute('data-drop');
      drop = next;
      drop?.box.setAttribute('data-drop', drop.place);
    };
    const move = (event: PointerEvent) => {
      source.setAttribute('data-dragging', '');
      mark(this.getDropTarget(event, source));
      const edge = 48;
      if (event.clientY < edge) scrollBy(0, -12);
      else if (event.clientY > innerHeight - edge) scrollBy(0, 12);
    };
    const finish = (commit: boolean) => {
      const target = drop;
      this.stop?.();
      if (commit && target) this.applyDrop(path, target, editing);
    };
    const up = () => finish(true);
    const cancel = () => finish(false);
    const key = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      cancel();
    };
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', cancel);
    addEventListener('keydown', key, true);
    this.stop = () => {
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', up);
      removeEventListener('pointercancel', cancel);
      removeEventListener('keydown', key, true);
      source.removeAttribute('data-dragging');
      mark(undefined);
      this.stop = undefined;
    };
  }

  private applyDrop(from: QueryPath, target: Drop, editing: EditingHost): void {
    const path = getPath(target.box);
    const { value, maxDepth } = this.host;
    let parent = path.slice(0, -1);
    let index = path[path.length - 1]! + (target.place === 'after' ? 1 : 0);
    if (target.place === 'inside') {
      const group = getQueryNode(value, path)!;
      if (!isQueryGroup(group)) return;
      parent = path;
      index = group.items.length;
    }
    const move = moveQueryNode(value, from, parent, index, maxDepth);
    if (move) this.apply(move, editing);
  }
}
