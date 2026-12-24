import type { WarFeatureController } from '../../../base/features.js';
import { LiveRegionController } from '../../../controllers/live-region.js';
import type { KanbanHost } from '../kanban-host.js';
import type { WarKanban } from '../war-kanban.js';
import {
  handleClick,
  handleFocusOut,
  handleInput,
} from '../interact-actions.js';
import { applyHistoryStep } from '../interact-commit.js';
import { syncTabStop } from '../interact-focus.js';
import { handleKeydown } from '../interact-keyboard.js';
import { handleLiftEnd } from '../interact-lift.js';
import { createDragListeners } from '../interact-pointer.js';
import { createSession } from '../interact-session.js';

/** Undoes or redoes one change of a board, for its `undo` and `redo` methods. */
export function handleHistoryStep(
  element: WarKanban,
  action: 'undo' | 'redo',
): boolean {
  return applyHistoryStep(element as unknown as KanbanHost, action);
}

/** Creates the listeners of the board's controls, keyboard and drag. */
export function createController(host: KanbanHost): WarFeatureController {
  createSession(
    host,
    new LiveRegionController(host, { debounce: 60 }),
    new LiveRegionController(host, { politeness: 'assertive', debounce: 60 }),
  );
  const listeners: [string, (event: Event) => void][] = [
    ['click', (event) => handleClick(host, event as MouseEvent)],
    ['keydown', (event) => handleKeydown(host, event as KeyboardEvent)],
    ['input', (event) => handleInput(host, event)],
    ['change', (event) => handleInput(host, event)],
    ['focusout', (event) => handleFocusOut(host, event as FocusEvent)],
    [
      'focusin',
      (event) => {
        const id = (event.target as HTMLElement).dataset?.['cardId'];
        const stops = host.renderRoot.querySelectorAll<HTMLElement>(
          '[data-card-id][tabindex="0"]',
        );
        if (id === undefined) return;
        for (const card of stops) card.tabIndex = -1;
        (event.target as HTMLElement).tabIndex = 0;
      },
    ],
  ];
  let unlisten: (() => void) | undefined;
  return {
    hostConnected() {
      for (const [type, listener] of listeners)
        host.renderRoot.addEventListener(type, listener);
      unlisten = createDragListeners(host);
    },
    hostDisconnected() {
      handleLiftEnd(host, false);
      for (const [type, listener] of listeners)
        host.renderRoot.removeEventListener(type, listener);
      unlisten?.();
    },
    updated() {
      syncTabStop(host);
    },
  };
}
