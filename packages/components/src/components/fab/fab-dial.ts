/** Pure helpers of the WarFab speed dial: action data, expansion geometry and keyboard search. */

export const DIAL_DIRECTIONS = [
  'up',
  'down',
  'left',
  'right',
  'start',
  'end',
  'auto',
] as const;
export const DIAL_LAYOUTS = ['linear', 'radial'] as const;
export const DIAL_TRIGGERS = ['click', 'hover', 'focus'] as const;
export const DIAL_LABEL_MODES = ['always', 'hover', 'none'] as const;

/** Deepest nesting level of an action group (the first level is 1). */
export const MAX_DIAL_DEPTH = 3;
/** Most actions kept per level; extra entries are ignored. */
export const MAX_DIAL_ACTIONS = 24;

export type WarFabDialDirection = (typeof DIAL_DIRECTIONS)[number];
export type WarFabDialLayout = (typeof DIAL_LAYOUTS)[number];
export type WarFabDialTrigger = (typeof DIAL_TRIGGERS)[number];
export type WarFabLabelMode = (typeof DIAL_LABEL_MODES)[number];
export type PhysicalDirection = 'up' | 'down' | 'left' | 'right';

/** One action of the speed dial. All fields except `label` are optional. */
export interface WarFabAction {
  id?: string;
  label: string;
  /** Text glyph shown in the action button (decorative). */
  icon?: string;
  disabled?: boolean;
  /** Hidden actions are not rendered and leave no gap. */
  hidden?: boolean;
  /** Why the action is disabled; read as its description. */
  reason?: string;
  /** `dot` or a positive integer, same grammar as the FAB `badge`. */
  badge?: string | number;
  badgeLabel?: string;
  tooltip?: string;
  /** Single character that activates the action while the dial is open. */
  shortcut?: string;
  /** Overrides the dial's `close-on-select` for this action. */
  closeOnSelect?: boolean;
  /** Nested actions (up to three levels in total). */
  children?: readonly WarFabAction[];
}

/** Sanitised action: every field has a definite value. */
export interface WarFabActionItem {
  id: string;
  label: string;
  icon: string;
  disabled: boolean;
  reason: string;
  badge: string | undefined;
  badgeLabel: string;
  tooltip: string;
  shortcut: string;
  closeOnSelect: boolean | undefined;
  children: WarFabActionItem[];
  source: WarFabAction;
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/** Turns untrusted `actions` data into a safe list: invalid, hidden and duplicate entries are dropped. */
export function normalizeActions(
  value: unknown,
  depth = 1,
  seen: Set<string> = new Set(),
): WarFabActionItem[] {
  if (!Array.isArray(value)) return [];
  const items: WarFabActionItem[] = [];
  for (const entry of value.slice(0, MAX_DIAL_ACTIONS) as unknown[]) {
    if (typeof entry !== 'object' || entry === null) continue;
    const raw = entry as WarFabAction;
    const label = text(raw.label);
    if (!label || raw.hidden === true) continue;
    const id = text(raw.id) || label;
    if (seen.has(id)) continue;
    seen.add(id);
    const shortcut = text(raw.shortcut);
    const badge =
      typeof raw.badge === 'number' ? String(raw.badge) : text(raw.badge);
    items.push({
      id,
      label,
      icon: text(raw.icon),
      disabled: raw.disabled === true,
      reason: text(raw.reason),
      badge: badge || undefined,
      badgeLabel: text(raw.badgeLabel),
      tooltip: text(raw.tooltip),
      shortcut: [...shortcut].length === 1 ? shortcut.toLowerCase() : '',
      closeOnSelect:
        typeof raw.closeOnSelect === 'boolean' ? raw.closeOnSelect : undefined,
      children:
        depth < MAX_DIAL_DEPTH
          ? normalizeActions(raw.children, depth + 1, seen)
          : [],
      source: raw,
    });
  }
  return items;
}

/** Parses the space-separated `trigger` list; unknown tokens are ignored and `click` is the fallback. */
export function parseTriggers(value: unknown): ReadonlySet<WarFabDialTrigger> {
  const tokens =
    typeof value === 'string' ? value.toLowerCase().split(/\s+/) : [];
  const found = new Set(
    tokens.filter((token): token is WarFabDialTrigger =>
      (DIAL_TRIGGERS as readonly string[]).includes(token),
    ),
  );
  return found.size ? found : new Set<WarFabDialTrigger>(['click']);
}

/** Parses `show-labels`: absent or an unknown value means `always`; `hover`, or `none`/`false` to hide. */
export function parseLabelMode(value: unknown): WarFabLabelMode {
  const mode = typeof value === 'string' ? value.trim().toLowerCase() : '';
  if (mode === 'hover') return 'hover';
  if (mode === 'none' || mode === 'false' || mode === 'never') return 'none';
  return 'always';
}

const ANGLES: Record<PhysicalDirection, number> = {
  up: 0,
  right: 90,
  down: 180,
  left: 270,
};

/** Resolves the logical and automatic directions to a physical one. */
export function resolveDirection(
  direction: WarFabDialDirection,
  rtl: boolean,
  auto: 'up' | 'down',
): PhysicalDirection {
  if (direction === 'auto') return auto;
  if (direction === 'start') return rtl ? 'right' : 'left';
  if (direction === 'end') return rtl ? 'left' : 'right';
  return direction;
}

/** Default radial centre angle (degrees, 0 = up, clockwise) for a direction. */
export function directionAngle(direction: PhysicalDirection): number {
  return ANGLES[direction];
}

/**
 * Offsets (pixels from the FAB centre) of `count` actions on an arc.
 * `angle` is the arc centre in degrees (0 = up, clockwise); `arc` is its span (360 = full circle).
 */
export function radialOffsets(
  count: number,
  angle: number,
  arc: number,
  radius?: number,
): { x: number; y: number }[] {
  if (count <= 0) return [];
  const full = arc >= 360;
  const step = full ? 360 / count : count > 1 ? arc / (count - 1) : 0;
  const first = full ? angle : angle - (count > 1 ? arc / 2 : 0);
  const minimum = 48;
  const span = full ? 2 * Math.PI : (arc * Math.PI) / 180;
  const needed = count > 1 ? (minimum * (full ? count : count - 1)) / span : 0;
  const r = Math.min(240, radius ?? Math.max(80, Math.ceil(needed)));
  return Array.from({ length: count }, (_, index) => {
    const radians = ((first + step * index) * Math.PI) / 180;
    return {
      x: Math.round(r * Math.sin(radians) * 100) / 100 || 0,
      y: Math.round(-r * Math.cos(radians) * 100) / 100 || 0,
    };
  });
}

/** Index of the next label starting with `query` (case-insensitive), searching after `from` and wrapping. */
export function typeaheadIndex(
  labels: readonly string[],
  query: string,
  from: number,
): number {
  const needle = query.toLowerCase();
  if (!needle) return -1;
  const repeated = [...needle].every((char) => char === needle[0]);
  const search = repeated ? (needle[0] ?? '') : needle;
  const start = repeated || needle.length === 1 ? from + 1 : from;
  for (let offset = 0; offset < labels.length; offset++) {
    const index = (start + offset + labels.length) % labels.length;
    if (labels[index]?.toLowerCase().startsWith(search)) return index;
  }
  return -1;
}
