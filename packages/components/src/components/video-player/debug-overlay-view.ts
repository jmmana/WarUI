/** The box drawn over the player; it never takes the pointer. */
import type { DebugLedger } from './debug-overlay-ledger.js';
import type { WarVideoPlayer } from './war-video-player.js';

export type WarVideoDebugPosition =
  'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

/** Players narrower than this show a badge instead of the rows. */
const BADGE_BELOW = 200;

const STYLE = `
.war-video-debug { position: absolute; z-index: 10; max-inline-size: 90%;
  margin: 0; padding: 4px 8px; pointer-events: none; text-align: start;
  font: 11px/1.4 monospace; border-radius: 4px; overflow: hidden;
  background: var(--war-color-surface, Canvas);
  color: var(--war-color-on-surface, CanvasText);
  border: 1px solid var(--war-color-border, CanvasText); }
`;

export interface DebugView {
  draw(rows: readonly [string, string][]): void;
}

function createBox(
  position: WarVideoDebugPosition,
  isAccessible: boolean,
): HTMLElement {
  const box = document.createElement('div');
  box.className = 'war-video-debug';
  const [block, inline] = position.split('-') as [string, string];
  box.style.setProperty(block === 'top' ? 'top' : 'bottom', '4px');
  box.style.setProperty(inline === 'left' ? 'left' : 'right', '4px');
  if (isAccessible) {
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', 'Player diagnostics');
  } else box.setAttribute('aria-hidden', 'true');
  return box;
}

/** Appends the box and its style to the player. */
export function createView(
  player: WarVideoPlayer,
  ledger: DebugLedger,
  position: WarVideoDebugPosition,
  isAccessible: boolean,
): DebugView {
  const box = createBox(position, isAccessible);
  const style = document.createElement('style');
  style.textContent = STYLE;
  const root = player.renderRoot;
  for (const [parent, node] of [
    [root, style],
    [root.querySelector('.frame') ?? root, box],
  ] as const) {
    parent.append(node);
    ledger.track('nodes', () => node.remove());
  }
  return {
    draw(rows) {
      const width = player.offsetWidth;
      const isBadge = width > 0 && width < BADGE_BELOW;
      box.toggleAttribute('data-badge', isBadge);
      const shown = isBadge ? [['debug', rows[0]![1]]] : rows;
      box.replaceChildren(
        ...shown.map(([name, value]) => {
          const line = document.createElement('div');
          line.dataset['metric'] = name;
          line.textContent = `${name}: ${value}`;
          return line;
        }),
      );
    },
  };
}
