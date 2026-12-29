import type {
  DashboardShortcutAction,
  DashboardShortcutMap,
} from './dashboard-keyboard-types.js';

/** The built-in bindings. Meta+Up and Meta+Down are the macOS Home and End. */
export const DASHBOARD_DEFAULT_SHORTCUTS: Readonly<
  Record<DashboardShortcutAction, readonly string[]>
> = {
  left: ['ArrowLeft'],
  right: ['ArrowRight'],
  up: ['ArrowUp'],
  down: ['ArrowDown'],
  firstInRow: ['Home'],
  lastInRow: ['End'],
  first: ['Control+Home', 'Meta+ArrowUp'],
  last: ['Control+End', 'Meta+ArrowDown'],
  toggleEdit: ['Control+Alt+E'],
  grab: ['Space', 'Enter'],
  drop: ['Space', 'Enter'],
  cancel: ['Escape'],
  resizeLeft: ['Shift+ArrowLeft'],
  resizeRight: ['Shift+ArrowRight'],
  resizeUp: ['Shift+ArrowUp'],
  resizeDown: ['Shift+ArrowDown'],
  enterContent: ['Enter', 'F2'],
  exitContent: ['Escape'],
  remove: ['Delete'],
  maximize: ['Control+Shift+M'],
  openMenu: ['Shift+F10', 'ContextMenu'],
};

export type DashboardBindings = Record<DashboardShortcutAction, string[]>;

const MODIFIERS = ['Control', 'Alt', 'Shift', 'Meta'];

/** True for a combination that cannot trap the keyboard in this action. */
export function isAllowedCombination(
  action: DashboardShortcutAction,
  combination: string,
): boolean {
  const key = combination.split('+').at(-1) ?? '';
  if (!key || MODIFIERS.includes(key) || key === 'Tab') return false;
  if (combination === 'Escape')
    return action === 'cancel' || action === 'exitContent';
  return true;
}

/** Lays `map` over `base`; returns the new bindings and what was refused. */
export function applyShortcutMap(
  base: Readonly<Record<DashboardShortcutAction, readonly string[]>>,
  map: DashboardShortcutMap,
): { bindings: DashboardBindings; rejected: string[] } {
  const bindings = Object.fromEntries(
    Object.entries(base).map(([action, list]) => [action, [...list]]),
  ) as DashboardBindings;
  const rejected: string[] = [];
  for (const [name, value] of Object.entries(map)) {
    const action = name as DashboardShortcutAction;
    if (!(action in bindings) || value === undefined) continue;
    const list = value === null ? [] : [value].flat();
    const allowed = list.filter((c) => isAllowedCombination(action, c));
    rejected.push(
      ...list.filter((c) => !allowed.includes(c)).map((c) => `${action}: ${c}`),
    );
    // A wholly refused value leaves the binding that was there.
    if (allowed.length || !list.length) bindings[action] = allowed;
  }
  return { bindings, rejected };
}

/** True when the event is exactly this combination. */
export function isShortcutMatch(
  event: KeyboardEvent,
  combination: string,
  useCode = false,
): boolean {
  const parts = combination.split('+');
  const key = parts.pop() ?? '';
  const pressed = [event.ctrlKey, event.altKey, event.shiftKey, event.metaKey];
  if (MODIFIERS.some((name, i) => parts.includes(name) !== pressed[i]))
    return false;
  const actual = useCode ? event.code : event.key;
  const wanted =
    key === 'Space' && !useCode
      ? ' '
      : useCode && key.length === 1
        ? `Key${key.toUpperCase()}`
        : key;
  return wanted.length === 1
    ? actual.toLowerCase() === wanted.toLowerCase()
    : actual === wanted;
}

/** Every action bound to this event, in map order. */
export function getMatchingActions(
  event: KeyboardEvent,
  bindings: DashboardBindings,
  useCode = false,
): DashboardShortcutAction[] {
  return (Object.keys(bindings) as DashboardShortcutAction[]).filter((action) =>
    bindings[action].some((c) => isShortcutMatch(event, c, useCode)),
  );
}

/** The value of `aria-keyshortcuts` for these actions. */
export function formatKeyShortcuts(
  bindings: DashboardBindings,
  actions: readonly DashboardShortcutAction[],
): string {
  return [...new Set(actions.flatMap((action) => bindings[action]))].join(' ');
}
