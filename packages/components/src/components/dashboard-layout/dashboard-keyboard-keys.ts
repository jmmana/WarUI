/** Which action a keydown means, for the panel it was pressed on. */
import {
  closeContent,
  focusEnd,
  focusNeighbour,
  handleRemoveShortcut,
  openContent,
  openPanelMenu,
  setEditMode,
} from './dashboard-keyboard-actions.js';
import type { KeyboardContext } from './dashboard-keyboard-context.js';
import {
  applyDrop,
  applyMoveStep,
  applyResizeStep,
  closeGrab,
  createGrab,
  getGrab,
} from './dashboard-keyboard-grab.js';
import {
  closeMaximized,
  handleMaximizedTab,
  openMaximized,
} from './dashboard-keyboard-maximize.js';
import { getMatchingActions } from './dashboard-keyboard-shortcuts.js';
import type { DashboardShortcutAction as Action } from './dashboard-keyboard-types.js';

/** A handler says false when the key was not for it in this state. */
type Handler = (ctx: KeyboardContext, id: string) => boolean | void;

const getResizeHandler =
  (arrow: 'left' | 'right' | 'up' | 'down'): Handler =>
  (ctx, id) =>
    applyResizeStep(ctx, id, arrow);

const getMoveHandler =
  (arrow: 'left' | 'right' | 'up' | 'down'): Handler =>
  (ctx, id) =>
    getGrab(ctx) ? applyMoveStep(ctx, arrow) : focusNeighbour(ctx, id, arrow);

const getIdleHandler =
  (run: (ctx: KeyboardContext, id: string) => void): Handler =>
  (ctx, id) => {
    if (getGrab(ctx)) return false;
    run(ctx, id);
    return true;
  };

/** Tried in this order; the first that takes the key wins. */
const HANDLERS: [Action, Handler][] = [
  ['cancel', (ctx) => closeGrab(ctx) || closeMaximized(ctx)],
  ['drop', (ctx) => applyDrop(ctx)],
  [
    'toggleEdit',
    (ctx) =>
      ctx.options.canEdit !== false &&
      (setEditMode(ctx, !ctx.element.editable, 'keyboard'), true),
  ],
  [
    'grab',
    (ctx, id) =>
      ctx.element.editable && !getGrab(ctx) && (createGrab(ctx, id), true),
  ],
  ['resizeLeft', getResizeHandler('left')],
  ['resizeRight', getResizeHandler('right')],
  ['resizeUp', getResizeHandler('up')],
  ['resizeDown', getResizeHandler('down')],
  ['left', getMoveHandler('left')],
  ['right', getMoveHandler('right')],
  ['up', getMoveHandler('up')],
  ['down', getMoveHandler('down')],
  ['firstInRow', getIdleHandler((ctx, id) => focusEnd(ctx, id, false, true))],
  ['lastInRow', getIdleHandler((ctx, id) => focusEnd(ctx, id, true, true))],
  ['first', getIdleHandler((ctx, id) => focusEnd(ctx, id, false, false))],
  ['last', getIdleHandler((ctx, id) => focusEnd(ctx, id, true, false))],
  ['remove', (ctx, id) => handleRemoveShortcut(ctx, id)],
  [
    'maximize',
    getIdleHandler((ctx, id) =>
      ctx.maximizedId ? closeMaximized(ctx) : openMaximized(ctx, id),
    ),
  ],
  ['openMenu', getIdleHandler((ctx, id) => openPanelMenu(ctx, id))],
  ['enterContent', getIdleHandler((ctx, id) => openContent(ctx, id))],
];

/** Keys the element acts on itself; they stop here so a disabled or remapped one stays quiet. */
const ELEMENT_KEYS = [
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
  'Enter',
  ' ',
];

/** Runs the first action of the event; true when one took it. */
function applyActions(
  ctx: KeyboardContext,
  event: KeyboardEvent,
  id: string,
): boolean {
  const matched = getMatchingActions(event, ctx.bindings, ctx.options.useCode);
  for (const [action, handle] of HANDLERS) {
    if (!matched.includes(action)) continue;
    if (!ctx.emit('war-shortcut', { action, event, id })) return true;
    if (handle(ctx, id) !== false) return true;
  }
  return false;
}

/** A key pressed on a panel or on the container. Capture phase: before the element. */
export function handlePanelKey(
  ctx: KeyboardContext,
  event: KeyboardEvent,
): void {
  if (event.key === 'Tab' && ctx.maximizedId)
    return handleMaximizedTab(ctx, event);
  const target = event.composedPath()[0] as HTMLElement;
  if (target.getRootNode() !== ctx.root || !target.matches('.tile,.grid'))
    return;
  ctx.host.modality = 'keyboard';
  const isElementKey =
    ELEMENT_KEYS.includes(event.key) ||
    (event.ctrlKey && event.altKey && event.key.toLowerCase() === 'e');
  const isTaken = applyActions(ctx, event, target.dataset['id'] ?? '');
  if (!isTaken && !isElementKey) return;
  // Also an arrow at an edge: a focused panel never scrolls the page.
  event.preventDefault();
  event.stopPropagation();
}

/** A key from inside a panel's content, after the widgets there had their turn. */
export function handleContentKey(
  ctx: KeyboardContext,
  event: KeyboardEvent,
): void {
  if (event.defaultPrevented) return;
  const path = event.composedPath() as Element[];
  const tile = path.find(
    (n) =>
      n instanceof HTMLElement &&
      n.getRootNode() === ctx.root &&
      n.matches('.tile'),
  );
  if (!tile || tile === path[0]) return;
  const matched = getMatchingActions(event, ctx.bindings, ctx.options.useCode);
  const isDone =
    matched.includes('exitContent') &&
    (closeMaximized(ctx) || closeContent(ctx));
  if (isDone) event.preventDefault();
}
