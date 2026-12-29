/** `scrollToCard`, `focusCard`, `selectCards` and `clearSelection`. */
import { handleApiCall, type ApiContext } from './api-context.js';
import { handleLane } from './api-lanes.js';
import { getCardLane } from './board-model.js';
import { getBoardUi } from './board-state.js';
import { setColumnCollapsed } from './column-actions.js';
import { getCardElement, syncCardScroll } from './interact-focus.js';
import { getColumnId } from './interact-move.js';
import { setSelection } from './interact-selection.js';
import type {
  KanbanActionResult,
  KanbanCardFocusOptions,
  KanbanScrollCardOptions,
} from './api-types.js';

/** Returns true once the card's column and lane are open, opening them if asked. */
async function openPlace(
  context: ApiContext,
  id: string,
  canExpand: boolean,
): Promise<boolean> {
  const { host } = context;
  const card = host.viewCards.find((item) => item.id === id)!;
  const columnId = getColumnId(host, card);
  const laneId = host.swimlaneField ? getCardLane(host, card) : undefined;
  const isColumnShut = host.collapsedColumnIds?.includes(columnId) ?? false;
  const isLaneShut =
    laneId !== undefined && getBoardUi(host).collapsedLanes.has(laneId);
  if (!isColumnShut && !isLaneShut) return true;
  if (!canExpand) return false;
  if (isColumnShut) setColumnCollapsed(host, columnId, false);
  if (isLaneShut) await handleLane(context, laneId!, false);
  await host.updateComplete;
  return !(
    host.collapsedColumnIds?.includes(columnId) ||
    (laneId !== undefined && getBoardUi(host).collapsedLanes.has(laneId))
  );
}

/** Returns the drawn card, drawing it first when its column is virtualized. */
async function getDrawnCard(
  context: ApiContext,
  id: string,
): Promise<HTMLElement | undefined> {
  const { host } = context;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const card = getCardElement(host, id);
    if (card) return card;
    syncCardScroll(host, id);
    host.requestUpdate();
    await host.updateComplete;
  }
  return getCardElement(host, id) ?? undefined;
}

/** Resolves when the card has stopped moving, or after two seconds. */
function getScrollSettled(card: HTMLElement): Promise<void> {
  return new Promise((resolve) => {
    let last = '';
    let still = 0;
    let frames = 0;
    const check = (): void => {
      const { x, y } = card.getBoundingClientRect();
      const now = `${x},${y}`;
      still = now === last ? still + 1 : 0;
      last = now;
      frames += 1;
      if (still >= 3 || frames > 120) resolve();
      else requestAnimationFrame(check);
    };
    requestAnimationFrame(check);
  });
}

/** Marks a card with an outline that pulses, so colour is not the only sign. */
function renderHighlight(card: HTMLElement, isReduced: boolean): void {
  card.setAttribute('data-highlight', '');
  card.style.outline =
    '3px solid var(--war-kanban-focus-ring-color, Highlight)';
  if (!isReduced)
    card.animate?.(
      { outlineOffset: ['0px', '4px', '0px'] },
      {
        duration: 600,
        iterations: 2,
      },
    );
  setTimeout(() => {
    card.style.outline = '';
    card.removeAttribute('data-highlight');
  }, 1600);
}

/** Brings a card into view. */
export function handleScrollCard(
  context: ApiContext,
  id: string,
  options: KanbanScrollCardOptions = {},
): Promise<KanbanActionResult> {
  return handleApiCall(context, {}, async (): Promise<KanbanActionResult> => {
    context.releaseRender?.();
    if (!context.host.viewCards.some((card) => card.id === id))
      return { status: 'not-found', cardId: id };
    if (!(await openPlace(context, id, options.expand ?? false)))
      return { status: 'hidden', cardId: id };
    const card = await getDrawnCard(context, id);
    // A filter or search keeps the card off the board.
    if (!card) return { status: 'hidden', cardId: id };
    const isReduced = Boolean(
      globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    );
    const behavior = isReduced ? 'instant' : (options.behavior ?? 'smooth');
    card.scrollIntoView?.({
      block: options.block ?? 'nearest',
      inline: options.inline ?? 'nearest',
      behavior,
    });
    if (behavior === 'smooth') await getScrollSettled(card);
    if (options.highlight) renderHighlight(card, isReduced);
    return { status: 'ok', cardId: id };
  });
}

/** Gives a card focus and the only tab stop. */
export function handleFocusCard(
  context: ApiContext,
  id: string,
  options: KanbanCardFocusOptions = {},
): Promise<boolean> {
  return handleApiCall(context, {}, async () => {
    context.releaseRender?.();
    const { host } = context;
    if (!host.viewCards.some((card) => card.id === id)) return false;
    if (!(await openPlace(context, id, true))) return false;
    getBoardUi(host).activeId = id;
    const card = await getDrawnCard(context, id);
    if (!card) return false;
    for (const other of host.renderRoot.querySelectorAll<HTMLElement>(
      '[data-card-id][tabindex="0"]',
    ))
      other.tabIndex = -1;
    card.tabIndex = 0;
    const visible = options.focusVisible ?? 'auto';
    card.focus({
      preventScroll: options.preventScroll ?? false,
      ...(visible !== 'auto' && { focusVisible: visible === 'always' }),
    } as FocusOptions);
    return true;
  });
}

/** Selects cards by id; unknown ids are left out. */
export function handleSelectCards(
  context: ApiContext,
  ids: readonly string[],
): readonly string[] {
  if (context.isDestroyed) return [];
  const { host, call } = context;
  const known = new Set(host.viewCards.map((card) => card.id));
  const asked = ids.filter((id) => known.has(id));
  call.depth += 1;
  setSelection(
    host,
    host.selectionMode === 'multiple' ? asked : asked.slice(0, 1),
  );
  call.depth -= 1;
  return host.selectedIds ?? [];
}
