export type { WarTooltipRectangle, WarTooltipVirtualAnchor } from './tooltip-placement-reference.js';
export { parseDefaultTrue, opposite, parseFiniteNumber, resolvePlacement, createVirtualReference } from './tooltip-placement-reference.js';
export { getBoundary, createLayerHandle, computeAvoidance, createMiddleware } from './tooltip-placement-avoidance.js';

// Names published in 2.0.0.
export { parseDefaultTrue as defaultTrue, parseFiniteNumber as finite, resolvePlacement as placementFor, createVirtualReference as virtualReference } from './tooltip-placement-reference.js';
export { getBoundary as boundaryFor, createLayerHandle as addLayer, computeAvoidance as avoidance } from './tooltip-placement-avoidance.js';
export { createMiddlewareList as middlewareFor } from './tooltip-placement-middleware.js';
