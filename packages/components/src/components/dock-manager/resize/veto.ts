import type { WarDockManager } from '../war-dock-manager.js';
import { getLinkedIds } from './link.js';
import { emitStart, type Resize } from './session.js';
import { parseRequest } from './request.js';

/** The private announcement of the dock manager. */
interface Speaker {
  say(text: string): void;
}

/**
 * Asks `war-before-resize` about new sizes. A listener may refuse them, or
 * change them with `detail.setSizes`; changed sizes are kept inside the limits.
 * Returns the pixels to apply, or null when refused.
 */
export function resolveProposal(
  host: WarDockManager,
  resize: Resize,
  pixels: number[],
): number[] | null {
  const { space, splitId, index, source } = resize;
  emitStart(host, resize);
  let changed: number[] | null = null;
  const detail = {
    splitterId: `${splitId}:${index}`,
    splitId,
    index,
    source,
    linkedSplitterIds: resize.links.flatMap(({ members }) =>
      getLinkedIds(host, members),
    ),
    sizesBefore: resize.before.map((value) => value / space),
    proposedSizes: pixels.map((value) => value / space),
    setSizes(shares: number[]): void {
      changed = shares;
    },
  };
  const allowed = host.dispatchEvent(
    new CustomEvent('war-before-resize', {
      bubbles: true,
      composed: true,
      cancelable: true,
      detail,
    }),
  );
  if (!allowed) {
    host.dispatchEvent(
      new CustomEvent('war-resize-rejected', {
        bubbles: true,
        composed: true,
        detail,
      }),
    );
    if (source === 'keyboard' && host.vetoMessage)
      (host as unknown as Speaker).say(host.vetoMessage);
    return null;
  }
  return changed ? parseRequest(resize.node, changed, space) : pixels;
}
