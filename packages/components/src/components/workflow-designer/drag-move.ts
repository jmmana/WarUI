/** Dragging a card to another place; a short press stays a click. */
import { getSelected } from './selection-state.js';
import type { EditingController } from './editing-controller.js';
import { handleCancel, handleGestureEnd, setGesture } from './gesture.js';
import { getLocked } from './lock.js';
import { applyOffset, getRects, isHeld } from './move-commands.js';
import { createSnapper, type Snapper } from './snap-drag.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

type Canvas = HTMLElement & { viewport: { zoom: number } };

/** The step a press may drag: its card, but not its buttons or fields. */
function getDragged(host: WarWorkflowDesigner, event: PointerEvent) {
  if (event.button !== 0 || host.isLocked) return undefined;
  if (host.options.draggable === false) return undefined;
  if (event.shiftKey || event.ctrlKey || event.metaKey) return undefined;
  for (const node of event.composedPath()) {
    const element = node as HTMLElement;
    if (element.matches?.('button, input, textarea, [data-handle]'))
      return undefined;
    if (element.matches?.('.card:not(.missing)')) return element.dataset.place;
  }
  return undefined;
}

/** The click that ends a drag selects nothing. */
function resolveClick(view: Window): void {
  const swallow = (event: Event) => event.stopPropagation();
  view.addEventListener('click', swallow, { capture: true, once: true });
  view.setTimeout(() => view.removeEventListener('click', swallow, true));
}

/** The steps a drag of `id` takes along: the selection when it is part of it. */
function openMove(
  host: WarWorkflowDesigner,
  editing: EditingController,
  id: string,
): string[] {
  if (!getSelected(host).includes(id)) host.choose([id]);
  const chosen = host.selectedIds.includes(id) ? host.selectedIds : [id];
  const locked = getLocked(host.flow);
  const ids = isHeld(host, chosen)
    ? []
    : chosen.filter((step) => !locked.has(step));
  host.notify('move-start', { ids });
  editing.say('workflowMoving', { count: ids.length });
  return ids;
}

/** Past this many steps a drag moves the cards only, to keep a frame short. */
const LIVE_LIMIT = 200;

/** Shows the steps where they would land, rerouting unless that is off. */
function applyPreview(
  host: WarWorkflowDesigner,
  drag: { ids: readonly string[]; x: number; y: number } | null,
): void {
  const isSmall = host.flow.steps.length <= LIVE_LIMIT;
  if (host.options.liveRerouting ?? isSmall) {
    host.ui.drag = drag;
    return;
  }
  for (const card of host.renderRoot.querySelectorAll<HTMLElement>('.card'))
    card.style.translate =
      drag && drag.ids.includes(card.dataset.place!)
        ? `${drag.x}px ${drag.y}px`
        : '';
}

/** Follows one pointer until it lifts or the drag drops; others are ignored. */
class Drag {
  isMoving = false;
  #ids: readonly string[] = [];
  #by = { x: 0, y: 0 };
  #snapper: Snapper | undefined;
  readonly #view: Window;
  readonly #zoom: number;

  constructor(
    private readonly host: WarWorkflowDesigner,
    private readonly editing: EditingController,
    private readonly id: string,
    private readonly start: PointerEvent,
    private readonly closed: () => void,
  ) {
    this.#view = host.ownerDocument.defaultView!;
    const canvas = host.renderRoot.querySelector<Canvas>('war-diagram');
    this.#zoom = canvas?.viewport.zoom || 1;
    this.#view.addEventListener('pointermove', this.#handleMove);
    this.#view.addEventListener('pointerup', this.#handleRelease);
    this.#view.addEventListener('pointercancel', this.#handleAbandon);
    this.#view.addEventListener('blur', this.#handleLoss);
    host.addController(this);
  }

  /** A locked designer drops the drag, with no edit. */
  hostUpdate(): void {
    if (this.host.isLocked) this.#handleLoss();
  }

  hostDisconnected(): void {
    this.#handleLoss();
  }

  /** The platform or the page took the drag away. */
  #handleLoss = (): void => {
    if (!this.isMoving || !handleCancel(this.host, 'external')) this.close();
  };

  close = (): void => {
    this.#view.removeEventListener('pointermove', this.#handleMove);
    this.#view.removeEventListener('pointerup', this.#handleRelease);
    this.#view.removeEventListener('pointercancel', this.#handleAbandon);
    this.#view.removeEventListener('blur', this.#handleLoss);
    this.host.removeController(this);
    handleGestureEnd(this.host);
    this.closed();
    this.#snapper?.close();
    applyPreview(this.host, null);
    if (this.isMoving) resolveClick(this.#view);
  };

  #handleMove = (event: PointerEvent): void => {
    if (event.pointerId !== this.start.pointerId) return;
    const x = event.clientX - this.start.clientX;
    const y = event.clientY - this.start.clientY;
    if (!this.isMoving) {
      const threshold = this.host.options.dragThreshold ?? 4;
      if (Math.hypot(x, y) <= threshold) return;
      this.isMoving = true;
      this.#ids = openMove(this.host, this.editing, this.id);
      const rects = getRects(this.host);
      this.#snapper = createSnapper(this.host, rects, this.#ids, this.id);
      const { close } = this;
      setGesture(this.host, { kind: 'move', ids: this.#ids, close });
    }
    const raw = { x: x / this.#zoom, y: y / this.#zoom };
    this.#by = this.#snapper!.compute(raw, event.altKey);
    applyPreview(this.host, { ids: this.#ids, ...this.#by });
    this.host.notify('move', { ids: this.#ids, delta: this.#by });
  };

  #handleRelease = (event: PointerEvent): void => {
    if (event.pointerId !== this.start.pointerId) return;
    const { isMoving, host } = this;
    const aligned = this.#snapper?.getAligned();
    this.close();
    if (!isMoving || host.isLocked) return;
    if (!applyOffset(this.editing, host, this.#ids, this.#by)) return;
    if (aligned) this.editing.live.announce(aligned);
  };

  #handleAbandon = (event: PointerEvent): void => {
    if (event.pointerId === this.start.pointerId) this.#handleLoss();
  };
}

/** Starts and cancels the drags of one designer. */
export function createDragHandlers(
  host: WarWorkflowDesigner,
  editing: EditingController,
) {
  let drag: Drag | undefined;
  return {
    press(event: PointerEvent): void {
      // One drag at a time: a second press is ignored.
      if (drag) return;
      const id = getDragged(host, event);
      if (id === undefined) return;
      drag = new Drag(host, editing, id, event, () => (drag = undefined));
    },
  };
}
