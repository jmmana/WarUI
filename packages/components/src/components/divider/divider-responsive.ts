import type { PropertyValues } from 'lit';
import { clamp, enumOr } from '../../base/variants.js';
import { BREAKPOINTS, CONTEXTS, CONTEXT_PRESETS, isBreakpoint, parseResponsive, resizeLimits, resolveResponsive, type ResponsiveRule, type WarDividerBreakpoint, type WarDividerContext } from './divider-contexts.js';
import { getLimitedItems } from './reliability.js';
import type { WarDividerOrientation, WarDividerSelfAlign, WarDividerVariant, Resize } from './divider-types.js';
import { SAMPLING_METHODS, ORIENTATIONS, VARIANTS, SELF_ALIGNS } from './divider-constants.js';
import type { DividerHost } from './divider-host.js';
import type { WarDivider } from './war-divider.js';

/** Computes limitInfo for WarDivider. */
export function getLimitInfo(host: DividerHost) {
  return getLimitedItems(host.cleanItems, {
    maxPoints: host.maxPoints > 0 ? host.maxPoints : 100_000,
    method: SAMPLING_METHODS[host.sampling] ?? 'windowing',
    start: host.windowStart,
  });
}

/** Computes resolvedContext for WarDivider. */
export function resolvedContext(host: DividerHost): WarDividerContext | undefined {
  return enumOr(host.for, CONTEXTS, undefined);
}

/** Computes resolvedHideBelow for WarDivider. */
export function resolvedHideBelow(host: DividerHost): WarDividerBreakpoint | undefined {
  return isBreakpoint(host.hideBelow) ? host.hideBelow : undefined;
}

/** Computes resolvedSelfAlign for WarDivider. */
export function resolvedSelfAlign(host: DividerHost): WarDividerSelfAlign | undefined {
  return enumOr(host.selfAlign, SELF_ALIGNS, undefined);
}

/** Computes resolvedVariant for WarDivider. */
export function resolvedVariant(host: DividerHost): WarDividerVariant {
  return enumOr(host.variant, VARIANTS, 'line');
}

/** Computes hiddenByBreakpoint for WarDivider. */
export function hiddenByBreakpoint(host: DividerHost): boolean {
  const bp = host.resolvedHideBelow;
  return bp !== undefined && !host.matchesMin(BREAKPOINTS[bp]);
}

/** Computes limits for WarDivider. */
export function limits(host: DividerHost) {
  return resizeLimits(host.min, host.max, host.step);
}

/** Computes resolvedValue for WarDivider. */
export function resolvedValue(host: DividerHost): number {
  const { min, max } = host.limits;
  const fallback = (min + max) / 2;
  return clamp(host.value, min, max, fallback);
}

/** Executes matchesMin for WarDivider. */
export function matchesMin(host: DividerHost, min: number): boolean {
  return host.queries.get(min)?.matches ?? true;
}

/** Executes rules for WarDivider. */
export function rules(host: DividerHost): ResponsiveRule[] {
  return parseResponsive(host.responsive);
}

/** Executes closeQueries for WarDivider. */
export function closeQueries(host: DividerHost): void {
  for (const query of host.queries.values())
    query.removeEventListener?.('change', host.onViewport);
  host.queries.clear();
}

/** Handles onViewport callback for WarDivider. */
export function onViewport(host: DividerHost): void {
  host.requestUpdate();
}

/** Executes syncQueries for WarDivider. */
export function syncQueries(host: DividerHost): void {
  const mins = new Set<number>();
  const bp = host.resolvedHideBelow;
  if (bp) mins.add(BREAKPOINTS[bp]);
  for (const rule of host.rules()) if (rule.min > 0) mins.add(rule.min);
  const key = [...mins].sort((a, b) => a - b).join(',');
  if (key === host.queryKey) return;
  host.queryKey = key;
  host.closeQueries();
  const win = host.ownerDocument.defaultView;
  for (const min of mins) {
    const query = win?.matchMedia?.(`(min-width: ${min}px)`);
    if (!query) continue;
    query.addEventListener?.('change', host.onViewport);
    host.queries.set(min, query);
  }
}

/** Executes applyOrientation for WarDivider. */
export function applyOrientation(host: DividerHost, changed: PropertyValues<WarDivider>): void {
  const preset = host.resolvedContext
    ? CONTEXT_PRESETS[host.resolvedContext]
    : undefined;
  const rules = host.rules();
  const responsive = resolveResponsive(rules, (min) => host.matchesMin(min));
  if (responsive) {
    host.baseOrientation ??= host.orientation;
    host.orientation = responsive;
  } else if (host.baseOrientation !== undefined) {
    host.orientation = host.baseOrientation;
    host.baseOrientation = undefined;
  } else if (changed.has('for') && preset?.orientation) {
    host.orientation = preset.orientation;
  } else if (
    changed.has('for') &&
    changed.get('for') === 'toolbar' &&
    host.orientation === 'vertical'
  ) {
    host.orientation = 'horizontal';
  }
}

/** Executes setValue for WarDivider. */
export function setValue(host: DividerHost, value: number): void {
  if (value === host.resolvedValue) return;
  host.value = value;
  host.setAttribute('aria-valuenow', String(value));
  host.emit('resize', { value });
}

/** Executes resizeHost for WarDivider. */
export function resizeHost(host: DividerHost): Parameters<Resize["onKey"]>[0] {
  return host;
}

/** Computes resolvedOrientation for WarDivider. */
export function resolvedOrientation(host: DividerHost): WarDividerOrientation {
  return enumOr(host.orientation, ORIENTATIONS, 'horizontal');
}

export { getLimitInfo as limitInfo };
