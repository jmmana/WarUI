/**
 * Panel min/max size constraints (DASH-A02-F05).
 *
 * Framework-free and DOM-free. Sizes and constraints are in grid units.
 *
 * Fields and defaults:
 *   minW  default 1        maxW  default columns
 *   minH  default 1        maxH  default unbounded (Infinity)
 *
 * Normalization rules, applied in this order by `resolvePanelConstraints`:
 *   1. A value that is not a finite number, or is below 1 after flooring (0,
 *      negatives), is ignored and the default applies. Fractions are floored.
 *   2. minW and maxW are capped to the column count.
 *   3. If min is greater than max on an axis, max is raised to equal min and a
 *      warning is returned.
 * Raw constraint values stay on the panel as declared; they are resolved each
 * time they are needed.
 *
 * Enforcement. `clampPanelSize` clamps a requested size into the resolved
 * range. `createConstrainedPanels` applies it to the initial sizes (without an
 * event) and to every `updatePanel` call. Changing a constraint re-evaluates
 * the current size immediately.
 *
 * `constraintViolation` payload: `{ id, requested, applied, constraints }`.
 * It fires once per `updatePanel` call whose applied size differs from the
 * requested one. When only a constraint changed, `requested` is the size the
 * panel had before the call.
 *
 * Accessibility helpers: `panelResizeLimitMessages` gives the announcement
 * text for reaching a limit, `describePanelConstraints` gives the text for
 * `aria-description`.
 */

import type { LayoutItem } from './collision-modes.js';

export interface PanelConstraints {
  minW?: number | undefined;
  minH?: number | undefined;
  maxW?: number | undefined;
  maxH?: number | undefined;
}

/** `maxH` is `Infinity` when unbounded. */
export interface ResolvedConstraints {
  minW: number;
  minH: number;
  maxW: number;
  maxH: number;
}

export interface PanelSize {
  w: number;
  h: number;
}

const valid = (value: number | undefined): number | undefined =>
  typeof value === 'number' && Number.isFinite(value) && Math.floor(value) >= 1
    ? Math.floor(value)
    : undefined;

export function resolvePanelConstraints(
  constraints: PanelConstraints,
  columns: number,
): { constraints: ResolvedConstraints; warnings: string[] } {
  if (!Number.isSafeInteger(columns) || columns < 1)
    throw new RangeError('columns must be a positive integer');
  const warnings: string[] = [];
  const cap = (value: number | undefined) =>
    value === undefined ? undefined : Math.min(value, columns);
  const minW = cap(valid(constraints.minW)) ?? 1;
  let maxW = cap(valid(constraints.maxW)) ?? columns;
  const minH = valid(constraints.minH) ?? 1;
  let maxH = valid(constraints.maxH) ?? Number.POSITIVE_INFINITY;
  if (maxW < minW) {
    warnings.push(`maxW (${maxW}) is below minW (${minW}); maxW raised to ${minW}`);
    maxW = minW;
  }
  if (maxH < minH) {
    warnings.push(`maxH (${maxH}) is below minH (${minH}); maxH raised to ${minH}`);
    maxH = minH;
  }
  return { constraints: { minW, minH, maxW, maxH }, warnings };
}

export function clampPanelSize(
  size: PanelSize,
  constraints: ResolvedConstraints,
): PanelSize {
  if (!Number.isFinite(size.w) || !Number.isFinite(size.h))
    throw new RangeError('Panel size must be finite numbers');
  return {
    w: Math.min(Math.max(Math.floor(size.w), constraints.minW), constraints.maxW),
    h: Math.min(Math.max(Math.floor(size.h), constraints.minH), constraints.maxH),
  };
}

/** Announcement texts for the limits that stopped a resize. */
export function panelResizeLimitMessages(
  requested: PanelSize,
  applied: PanelSize,
): string[] {
  const messages: string[] = [];
  const w = Math.floor(requested.w);
  const h = Math.floor(requested.h);
  if (w < applied.w) messages.push('Minimum width reached');
  else if (w > applied.w) messages.push('Maximum width reached');
  if (h < applied.h) messages.push('Minimum height reached');
  else if (h > applied.h) messages.push('Maximum height reached');
  return messages;
}

/** Text for `aria-description`: current, minimum and maximum size. */
export function describePanelConstraints(
  size: PanelSize,
  constraints: ResolvedConstraints,
): string {
  const maxH =
    constraints.maxH === Number.POSITIVE_INFINITY ? 'any' : String(constraints.maxH);
  return `Current size ${size.w} by ${size.h}. Minimum ${constraints.minW} by ${constraints.minH}. Maximum ${constraints.maxW} by ${maxH}.`;
}

export interface ConstrainedPanel extends LayoutItem, PanelConstraints {}

export interface PanelPatch extends PanelConstraints {
  w?: number | undefined;
  h?: number | undefined;
}

export interface PanelConstraintViolation {
  id: string;
  requested: PanelSize;
  applied: PanelSize;
  constraints: ResolvedConstraints;
}

export interface ConstrainedPanelsOptions {
  columns: number;
  panels: readonly ConstrainedPanel[];
  /** Receives normalization warnings. Default `console.warn`. */
  warn?: (message: string) => void;
}

export interface ConstrainedPanels {
  getPanels(): ConstrainedPanel[];
  getConstraints(id: string): ResolvedConstraints;
  updatePanel(id: string, patch: PanelPatch): ConstrainedPanel;
  on(
    event: 'constraintViolation',
    listener: (violation: PanelConstraintViolation) => void,
  ): () => void;
}

export function createConstrainedPanels(
  options: ConstrainedPanelsOptions,
): ConstrainedPanels {
  const { columns } = options;
  const warn = options.warn ?? ((message: string) => console.warn(message));
  const listeners = new Set<(violation: PanelConstraintViolation) => void>();
  const panels: ConstrainedPanel[] = options.panels.map((panel) => ({ ...panel }));
  const find = (id: string): ConstrainedPanel => {
    const panel = panels.find((p) => p.id === id);
    if (!panel) throw new RangeError(`Unknown panel: ${id}`);
    return panel;
  };
  const resolve = (panel: ConstrainedPanel, log: boolean): ResolvedConstraints => {
    const result = resolvePanelConstraints(panel, columns);
    if (log) for (const message of result.warnings) warn(`Panel ${panel.id}: ${message}`);
    return result.constraints;
  };

  for (const panel of panels) {
    const size = clampPanelSize(panel, resolve(panel, true));
    panel.w = size.w;
    panel.h = size.h;
  }

  return {
    getPanels: () => panels.map((panel) => ({ ...panel })),
    getConstraints: (id) => resolve(find(id), false),
    updatePanel(id, patch) {
      const panel = find(id);
      const requested: PanelSize = { w: patch.w ?? panel.w, h: patch.h ?? panel.h };
      if (!Number.isFinite(requested.w) || !Number.isFinite(requested.h))
        throw new RangeError('Panel size must be finite numbers');
      for (const key of ['minW', 'minH', 'maxW', 'maxH'] as const)
        if (key in patch) panel[key] = patch[key];
      const constraints = resolve(panel, true);
      const applied = clampPanelSize(requested, constraints);
      panel.w = applied.w;
      panel.h = applied.h;
      if (
        applied.w !== Math.floor(requested.w) ||
        applied.h !== Math.floor(requested.h)
      ) {
        const violation: PanelConstraintViolation = {
          id,
          requested,
          applied,
          constraints,
        };
        for (const listener of [...listeners]) listener(violation);
      }
      return { ...panel };
    },
    on(_event, listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}