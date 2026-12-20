import { serialize } from './group-selection.js';
import type { WarButtonGroupToolbarRule, WarButtonGroupToolbarState, WarButtonGroupInteractionKind, WarButtonGroupInteraction } from './button-group-toolbar-patterns.js';

// ---- Responsive toolbar priority integration (F10) ----

export interface ToolbarGroupMetric {
  id: string;
  width: number;
  priority: number;
  minWidth?: number;
}


/**
 * Evaluates responsive toolbar states (`expanded` | `compact` | `collapsed`)
 * for a set of toolbar groups using data-driven priority rules.
 */
export function evaluateToolbarGroups(
  groups: readonly ToolbarGroupMetric[],
  availableWidth: number,
  rules: readonly WarButtonGroupToolbarRule[] = [],
): Map<string, WarButtonGroupToolbarState> {
  const result = new Map<string, WarButtonGroupToolbarState>();
  if (groups.length === 0) return result;

  const ruleById = new Map<string, WarButtonGroupToolbarRule>();
  for (const rule of rules) {
    if (rule.id) ruleById.set(rule.id, rule);
  }

  for (const group of groups) result.set(group.id, 'expanded');

  if (!Number.isFinite(availableWidth) || availableWidth <= 0) {
    return result;
  }

  // Apply explicit maxWidth rules first.
  for (const group of groups) {
    const rule = ruleById.get(group.id);
    if (
      rule?.maxWidth !== undefined &&
      Number.isFinite(rule.maxWidth) &&
      availableWidth < rule.maxWidth
    ) {
      result.set(
        group.id,
        rule.collapse === 'compact' ? 'compact' : 'collapsed',
      );
    }
  }

  const widthOf = (): number =>
    groups.reduce((sum, g) => {
      const state = result.get(g.id) ?? 'expanded';
      if (state === 'collapsed') return sum;
      if (state === 'compact') {
        return sum + Math.max(0, g.minWidth ?? Math.round(g.width * 0.55));
      }
      return sum + Math.max(0, g.width);
    }, 0);

  if (widthOf() <= availableWidth) return result;

  // Sort lowest priority first; ties break by later position in toolbar.
  return computeOrder(groups, ruleById, widthOf, availableWidth, result);
}


/** Computes order for evaluateToolbarGroups. */
function computeOrder(groups: readonly ToolbarGroupMetric[], ruleById: Map<string, WarButtonGroupToolbarRule>, widthOf: () => number, availableWidth: number, result: Map<string, WarButtonGroupToolbarState>) {
  const order = groups
    .map((group, index) => {
      const rule = ruleById.get(group.id);
      const priority = Number.isFinite(rule?.priority)
        ? rule!.priority
        : Number.isFinite(group.priority)
          ? group.priority
          : 0;
      return { group, index, priority, rule };
    })
    .sort((a, b) => a.priority - b.priority || b.index - a.index);

  // First downgrade lowest-priority groups to compact if not already collapsed.
  for (const entry of order) {
    if (widthOf() <= availableWidth) break;
    if (result.get(entry.group.id) === 'expanded') {
      const target: WarButtonGroupToolbarState = entry.rule?.collapse === 'hide' || entry.rule?.collapse === 'overflow'
        ? 'collapsed'
        : 'compact';
      result.set(entry.group.id, target);
    }
  }

  // Next collapse remaining compact/expanded groups (except the highest priority one).
  for (let i = 0; i < order.length - 1; i++) {
    if (widthOf() <= availableWidth) break;
    const entry = order[i]!;
    if (result.get(entry.group.id) !== 'collapsed') {
      result.set(entry.group.id, 'collapsed');
    }
  }

  return result;
}

// ---- Analytics-free interaction payload (F11) ----

function sanitizePrimitive(
  value: unknown,
  redacted = false,
): string | number | boolean | null {
  if (redacted) return '[redacted]';
  if (value === null || value === undefined) return null;
  if (
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  ) {
    return typeof value === 'number' && !Number.isFinite(value) ? null : value;
  }
  const text = serialize(value);
  return text === '' ? null : text;
}


/**
 * Builds a strictly plain, JSON-serializable interaction event payload with
 * zero DOM references and zero network side effects.
 */
export function createInteractionPayload(input: {
  kind: WarButtonGroupInteractionKind;
  value: unknown;
  values: readonly unknown[];
  index: number;
  pattern: string;
  mode: string;
  source: 'pointer' | 'keyboard' | 'api';
  redacted?: boolean;
  timestamp?: number;
}): WarButtonGroupInteraction {
  const safeValues: (string | number | boolean)[] = [];
  if (!input.redacted) {
    for (const item of input.values) {
      const clean = sanitizePrimitive(item, false);
      if (clean !== null) safeValues.push(clean);
    }
  }
  return {
    kind: input.kind,
    value: sanitizePrimitive(input.value, input.redacted),
    values: safeValues,
    index: Number.isFinite(input.index) ? Math.floor(input.index) : -1,
    pattern: String(input.pattern || 'none'),
    mode: String(input.mode || 'action'),
    source: input.source,
    timestamp:
      typeof input.timestamp === 'number' && Number.isFinite(input.timestamp)
        ? input.timestamp
        : Date.now(),
  };
}
