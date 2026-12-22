/** Places the open panel next to its anchor: sheet, dock or floating. */
import {
  getFloatingLibrary,
  loadFloatingLibrary,
  applyPanelHold,
  applyPanelRelease,
  type FloatingLibrary,
} from '../../controllers/overlay/floating-loader.js';
import type { PopoverHost } from './popover-host.js';

type Reference = Parameters<FloatingLibrary['computePosition']>[0];
type Position = Awaited<ReturnType<FloatingLibrary['computePosition']>>;

/** Recomputes the position of the open panel of `host`. */
export async function updatePanelPosition(host: PopoverHost): Promise<void> {
  const panel = host.panel;
  const reference = host.reference();
  // A panel that stops being positioned (inline, no anchor) must not stay hidden.
  if (!panel || !reference || !host.present || host.inline)
    return applyPanelRelease(panel);
  const sheet =
    host.sheetBelow > 0 &&
    (host.ownerDocument.defaultView?.innerWidth ?? Infinity) < host.sheetBelow;
  panel.dataset.presentation = sheet ? 'sheet' : 'floating';
  if (sheet) return applyPanelRelease(panel);
  if (host.dock !== 'none') {
    applyPanelRelease(panel);
    applyDock(host, panel);
    return;
  }
  if (host.matchWidth && reference instanceof Element) {
    panel.style.inlineSize = `${reference.getBoundingClientRect().width}px`;
  }
  const tip = host.renderRoot.querySelector<HTMLElement>('[part="arrow"]');
  applyPanelHold(panel);
  const started = performance.now();
  const result = await computePanelPosition(host, reference, panel, tip);
  host.positionMs = performance.now() - started;
  applyPanelRelease(panel);
  if (!host.present) return;
  applyPosition(host, reference, panel, tip, result);
}

function applyDock(host: PopoverHost, panel: HTMLElement): void {
  const [block, inline] = host.dock.split('-') as [string, string];
  panel.style.inset = 'auto';
  panel.style.setProperty(block === 'top' ? 'top' : 'bottom', '0.5rem');
  panel.style.setProperty(
    inline === 'start' ? 'inset-inline-start' : 'inset-inline-end',
    '0.5rem',
  );
}

/** The collision, sizing and arrow steps the panel asks for. */
function createMiddleware(
  host: PopoverHost,
  library: FloatingLibrary,
  panel: HTMLElement,
  tip: HTMLElement | null,
) {
  const { offset, flip, shift, size, arrow, hide } = library;
  const edge = host.safeArea ? host.safeInsets() : undefined;
  const collide = {
    padding: edge ?? host.collisionPadding,
    ...(host.boundaryElement() ? { boundary: host.boundaryElement()! } : {}),
  };
  return [
    offset({
      mainAxis: host.offset + (tip ? host.arrowSize / 2 : 0),
      alignmentAxis: host.alignOffset || null,
      crossAxis: host.alignOffset,
    }),
    ...(host.flip ? [flip(collide)] : []),
    ...(host.shift ? [shift(collide)] : []),
    size({
      ...collide,
      apply: ({ availableHeight }) => {
        const limit = host.maxHeight || Math.max(80, availableHeight);
        panel.style.maxBlockSize = `${limit}px`;
      },
    }),
    ...(tip ? [arrow({ element: tip, padding: 6 })] : []),
    ...(host.hideWhenDetached ? [hide()] : []),
  ];
}

async function computePanelPosition(
  host: PopoverHost,
  reference: Reference,
  panel: HTMLElement,
  tip: HTMLElement | null,
): Promise<Position> {
  const library = getFloatingLibrary() ?? (await loadFloatingLibrary());
  const middleware = createMiddleware(host, library, panel, tip);
  try {
    return await library.computePosition(reference, panel, {
      strategy: 'fixed',
      placement: host.placement,
      middleware,
    });
  } catch {
    // Minimal or mocked layout: fall back to the anchor point, never throw.
    const point = host.anchorPoint ?? { x: 0, y: 0 };
    return {
      x: point.x,
      y: point.y,
      placement: host.placement,
      strategy: 'fixed',
      middlewareData: {},
    };
  }
}

function applyPosition(
  host: PopoverHost,
  reference: Reference,
  panel: HTMLElement,
  tip: HTMLElement | null,
  result: Position,
): void {
  panel.style.left = `${Math.max(0, Number.isFinite(result.x) ? result.x : 0)}px`;
  panel.style.top = `${Math.max(0, Number.isFinite(result.y) ? result.y : 0)}px`;
  panel.style.visibility = result.middlewareData.hide?.referenceHidden
    ? 'hidden'
    : '';
  panel.dataset.placement = result.placement;
  host.placedAt = result.placement;
  if (tip) {
    const { x, y } = result.middlewareData.arrow ?? {};
    tip.style.left = x === undefined ? '' : `${x}px`;
    tip.style.top = y === undefined ? '' : `${y}px`;
  }
  const spot = host.renderRoot.querySelector<HTMLElement>('[part="spotlight"]');
  if (spot) {
    const box = reference.getBoundingClientRect();
    Object.assign(spot.style, {
      left: `${box.x - 4}px`,
      top: `${box.y - 4}px`,
      width: `${box.width + 8}px`,
      height: `${box.height + 8}px`,
    });
  }
}
