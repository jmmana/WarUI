/** Keys, focus, pointer and the element's events, listened to until `close()`. */
import type { KeyboardContext } from './dashboard-keyboard-context.js';
import { setEditMode } from './dashboard-keyboard-actions.js';
import { focusTileById } from './dashboard-keyboard-focus.js';
import { closeGrab, getGrab } from './dashboard-keyboard-grab.js';
import { handleContentKey, handlePanelKey } from './dashboard-keyboard-keys.js';
import { openMaximized } from './dashboard-keyboard-maximize.js';
import { openSettings } from './dashboard-keyboard-modal.js';
import { getDeepFocus } from './dashboard-keyboard-panels.js';

type Detail = { id: string; keyboard?: boolean };

/** Follows the panel that has the focus, and whether its content has the keyboard. */
function handleFocusIn(ctx: KeyboardContext): void {
  const { signal } = ctx.abort;
  let previousId = '';
  ctx.element.addEventListener(
    'focusin',
    (event) => {
      const path = event.composedPath() as Element[];
      const tile = path.find(
        (n) =>
          n instanceof HTMLElement &&
          n.getRootNode() === ctx.root &&
          n.matches('.tile'),
      );
      ctx.hasFocus = true;
      const isEmptyGrid =
        !ctx.items.length && (path[0] as Element).matches?.('.grid');
      if (isEmptyGrid) ctx.say('dashEmpty');
      if (!tile) return;
      const id = (tile as HTMLElement).dataset['id'] ?? '';
      const entered = tile === path[0] ? '' : id;
      if (entered !== ctx.enteredId) {
        ctx.enteredId = entered;
        ctx.host.requestUpdate();
      }
      if (id === previousId) return;
      const source = ctx.host.modality === 'none' ? 'api' : ctx.host.modality;
      ctx.emit('war-focus-change', { previousId, id, source });
      previousId = id;
    },
    { signal },
  );
}

/** Keys, focus and pointer on the element and its shadow root. */
export function handleInput(ctx: KeyboardContext): void {
  const { signal } = ctx.abort;
  const capture = { signal, capture: true };
  ctx.root.addEventListener(
    'keydown',
    (e) => handlePanelKey(ctx, e as KeyboardEvent),
    capture,
  );
  ctx.element.addEventListener('keydown', (e) => handleContentKey(ctx, e), {
    signal,
  });
  ctx.root.addEventListener(
    'pointerdown',
    () => {
      ctx.host.modality = 'pointer';
      closeGrab(ctx, 'pointer');
    },
    capture,
  );
  handleFocusIn(ctx);
  ctx.element.addEventListener(
    'focusout',
    () => setTimeout(() => handleLeave(ctx)),
    { signal },
  );
}

/** Focus that left for good ends a grab; a redraw that only moved the node does not. */
function handleLeave(ctx: KeyboardContext): void {
  if (ctx.isClosed()) return;
  const active = ctx.element.ownerDocument.activeElement;
  if (ctx.root.activeElement || ctx.element.contains(active)) return;
  const id = ctx.host.focusId;
  if (getGrab(ctx)) closeGrab(ctx, 'focus');
  else if (id && !ctx.getTile(id)) return;
  ctx.hasFocus = false;
  ctx.enteredId = '';
}

/** The element's own events the rules follow. */
export function handleElementEvents(ctx: KeyboardContext): void {
  const { signal } = ctx.abort;
  const on = (type: string, handle: (detail: Detail) => void) =>
    ctx.element.addEventListener(
      type,
      (e) =>
        e.target === ctx.element && handle((e as CustomEvent<Detail>).detail),
      { signal },
    );
  let pointerId = '';
  for (const type of ['war-drag-start', 'war-resize-start'])
    on(type, ({ id, keyboard }) => (pointerId = keyboard ? '' : id));
  for (const type of ['war-drag-end', 'war-resize-end'])
    on(type, ({ id }) => {
      if (id !== pointerId) return;
      pointerId = '';
      void ctx.element.updateComplete.then(() =>
        focusTileById(ctx, id, { preventScroll: true }),
      );
    });
  for (const type of ['war-breakpoint-change', 'war-stack-change'])
    on(type, () => closeGrab(ctx, 'breakpoint'));
  on(
    'war-edit-mode-change',
    () => !ctx.element.editable && closeGrab(ctx, 'mode'),
  );
  on('war-panel-action', (detail) => {
    const { id, action } = detail as Detail & { action: string };
    const trigger = getDeepFocus(ctx.element.ownerDocument) ?? undefined;
    if (action === 'maximize') openMaximized(ctx, id, trigger);
    else if (action === 'settings') openSettings(ctx, id, trigger);
  });
}

/** The page's button that switches edit mode. */
export function handleToggleButton(ctx: KeyboardContext): void {
  ctx.options.toggleButton?.addEventListener(
    'click',
    (event) =>
      setEditMode(
        ctx,
        !ctx.element.editable,
        (event as MouseEvent).detail ? 'pointer' : 'keyboard',
      ),
    { signal: ctx.abort.signal },
  );
}
