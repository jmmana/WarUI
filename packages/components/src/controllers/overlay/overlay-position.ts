import type { Placement } from '@floating-ui/dom';
import {
  getFloatingLibrary,
  loadFloatingLibrary,
  applyPanelRelease,
  type FloatingLibrary,
} from './floating-loader.js';
import type { OpenLayer, OverlayOptions } from './overlay-types.js';

/** What the position update needs to know about the overlay it moves. */
export interface PositionContext {
  layer: OpenLayer;
  options: OverlayOptions;
  placement: Placement;
  tip: HTMLElement | undefined;
  /** True when a newer position request replaced this one. */
  isStale: () => boolean;
  /** True while the layer is still the one the controller shows. */
  isActive: () => boolean;
}

/** Builds the flip middleware, unless the options turn it off. */
function createFlipMiddleware(
  { flip }: FloatingLibrary,
  options: OverlayOptions,
) {
  if (options.flip === false) return [];
  return [
    flip({
      ...(options.boundary ? { boundary: options.boundary } : {}),
      ...(options.collisionPadding === undefined
        ? {}
        : { padding: options.collisionPadding }),
      ...(options.fallbackPlacements
        ? { fallbackPlacements: options.fallbackPlacements }
        : {}),
      ...(options.flipStrategy === 'first-fit'
        ? { fallbackStrategy: 'initialPlacement' as const }
        : {}),
    }),
  ];
}

/** Builds the middleware list: offset, flip, shift, size and the arrow. */
function createMiddlewareList(
  library: FloatingLibrary,
  { layer, options, tip, isStale }: PositionContext,
) {
  const { arrow, limitShift, offset, shift, size } = library;
  const area = {
    padding: options.collisionPadding ?? 4,
    ...(options.boundary ? { boundary: options.boundary } : {}),
  };
  return [
    offset({
      mainAxis: options.offset ?? 4,
      crossAxis: options.crossOffset ?? 0,
    }),
    ...createFlipMiddleware(library, options),
    ...(options.shift === false
      ? []
      : [
          shift({
            ...area,
            ...(options.limitShift ? { limiter: limitShift() } : {}),
          }),
        ]),
    size({
      ...area,
      apply: ({ availableWidth, availableHeight }) => {
        if (isStale()) return;
        layer.panel.style.setProperty(
          '--war-overlay-available-width',
          `${Math.max(0, availableWidth)}px`,
        );
        layer.panel.style.setProperty(
          '--war-overlay-available-height',
          `${Math.max(0, availableHeight)}px`,
        );
      },
    }),
    ...(tip ? [arrow({ element: tip })] : []),
  ];
}

/** Writes the computed position, the placement attribute and the arrow offset. */
function applyPosition(
  context: PositionContext,
  {
    x,
    y,
    placement,
    strategy,
    middlewareData,
  }: Awaited<ReturnType<FloatingLibrary['computePosition']>>,
): void {
  const { layer, options, tip } = context;
  if (context.isStale() || !context.isActive()) return;
  applyPanelRelease(layer.panel);
  Object.assign(layer.panel.style, {
    position: strategy,
    left: `${x}px`,
    top: `${y}px`,
    right: 'auto',
    bottom: 'auto',
    margin: '0',
  });
  if (layer.panel.dataset.placement !== placement) {
    layer.panel.dataset.placement = placement;
    options.onPlacement?.(placement);
  }
  if (tip) {
    tip.style.left =
      middlewareData.arrow?.x === undefined
        ? ''
        : `${middlewareData.arrow.x}px`;
    tip.style.top =
      middlewareData.arrow?.y === undefined
        ? ''
        : `${middlewareData.arrow.y}px`;
  }
}

/** Computes where the panel goes next to its anchor and moves it there. */
export function updateOverlayPosition(context: PositionContext): void {
  const library = getFloatingLibrary();
  if (library) return computeOverlayPosition(library, context);
  void loadFloatingLibrary().then((loaded) => {
    if (!context.isStale() && context.isActive()) computeOverlayPosition(loaded, context);
  });
}

/** Runs the position computation with a library that is ready. */
function computeOverlayPosition(library: FloatingLibrary, context: PositionContext): void {
  const { layer, options } = context;
  void library
    .computePosition(layer.anchor, layer.panel, {
      placement: context.placement,
      strategy: options.strategy ?? 'fixed',
      middleware: createMiddlewareList(library, context),
    })
    .then((result) => applyPosition(context, result))
    .catch(() => {
      // A detached or unmeasurable anchor is handled by the next position update.
      applyPanelRelease(layer.panel);
    });
}
