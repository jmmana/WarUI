/** `keyboard.helpShortcuts`: the keys that reach the help of a property. */
import { devWarn } from '../../base/dev-warn.js';
import type { WarPropertyGrid } from './war-property-grid.js';

export type HelpAction = 'focus' | 'collapse' | 'docs';

const DEFAULTS: Record<HelpAction, string> = {
  focus: 'F1',
  collapse: 'Mod+Shift+H',
  docs: 'Shift+F1',
};

const warned = new WeakSet<object>();

/** Says once when two actions, or an action and reset, ask for one key. */
function handleConflicts(
  host: WarPropertyGrid,
  list: readonly (readonly [HelpAction, string])[],
): void {
  if (!host.keyboard || warned.has(host.keyboard)) return;
  const taken = new Map<string, string>();
  if (host.resetShortcut)
    taken.set(host.resetShortcut.toLowerCase(), 'resetShortcut');
  for (const [action, keys] of list) {
    const other = taken.get(keys.toLowerCase());
    if (other) {
      warned.add(host.keyboard);
      devWarn(host.localName, `"${keys}" is asked by ${other} and ${action}.`);
    }
    taken.set(keys.toLowerCase(), action);
  }
}

/** Each action with its keys; none unless `helpShortcuts` is on. */
export function getHelpShortcuts(
  host: WarPropertyGrid,
): readonly (readonly [HelpAction, string])[] {
  const asked = host.keyboard?.helpShortcuts;
  if (!asked) return [];
  const map = asked === true ? {} : asked;
  const list = (Object.keys(DEFAULTS) as HelpAction[]).flatMap((action) => {
    const keys = map[action] ?? DEFAULTS[action];
    return keys ? [[action, keys] as const] : [];
  });
  handleConflicts(host, list);
  return list;
}
