import { isApplePlatform } from '../../controllers/platform.js';
import type { KanbanHost } from './kanban-host.js';
import type { KanbanCommandId, KanbanKeyboardOptions } from './kanban-types.js';

/** The keys of each command; `Mod` is Cmd on macOS and Ctrl elsewhere. */
export const DEFAULT_KEYS: Readonly<
  Record<KanbanCommandId, readonly string[]>
> = {
  'card.open': ['Enter'],
  'card.edit': ['F2'],
  'card.delete': ['Delete', 'Backspace'],
  'card.enter': [],
  'card.lift': ['Space'],
  'card.select': ['Mod+Space'],
  'card.selectRange': ['Shift+Space'],
  'card.selectColumn': ['Mod+a'],
  'card.moveToTop': [],
  'card.moveToBottom': [],
  'card.moveUp': [],
  'card.moveDown': [],
  'card.move': [],
  'card.positionDialog': [],
  'card.moveMenu': ['Shift+F10', 'ContextMenu'],
  'selection.clear': ['Escape'],
  'selection.up': ['Shift+ArrowUp'],
  'selection.down': ['Shift+ArrowDown'],
  'focus.card': [],
  'focus.up': ['ArrowUp'],
  'focus.down': ['ArrowDown'],
  'focus.left': ['ArrowLeft'],
  'focus.right': ['ArrowRight'],
  'focus.first': ['Home'],
  'focus.last': ['End'],
  'focus.pageUp': ['PageUp'],
  'focus.pageDown': ['PageDown'],
  'focus.boardStart': ['Mod+Home'],
  'focus.boardEnd': ['Mod+End'],
  'focus.laneUp': ['Mod+ArrowUp'],
  'focus.laneDown': ['Mod+ArrowDown'],
  'history.undo': ['Mod+z'],
  'history.redo': ['Mod+y', 'Mod+Shift+z'],
};

const MODIFIERS = ['Ctrl', 'Meta', 'Alt', 'Shift'] as const;

/** Writes a key with its modifiers in one order, such as `Ctrl+Shift+z`. */
function formatBinding(modifiers: ReadonlySet<string>, key: string): string {
  const name =
    key === ' ' ? 'Space' : key.length === 1 ? key.toLowerCase() : key;
  // Shift is already part of a printed sign such as `?`.
  const isSign = name.length === 1 && name === name.toUpperCase();
  const held = MODIFIERS.filter(
    (item) => modifiers.has(item) && !(item === 'Shift' && isSign),
  );
  return [...held, name].join('+');
}

/** Returns the binding of a pressed key, given the key as the board's axis reads it. */
export function getEventBinding(event: KeyboardEvent, key: string): string {
  const flags = [event.ctrlKey, event.metaKey, event.altKey, event.shiftKey];
  return formatBinding(new Set(MODIFIERS.filter((_, at) => flags[at])), key);
}

/** Returns the bindings a written one stands for, with `Mod` replaced. */
function getBindings(text: string, mods: readonly string[]): string[] {
  const parts = text.split('+');
  const key = parts.pop()!;
  return mods.map((mod) =>
    formatBinding(
      new Set(parts.map((part) => (part === 'Mod' ? mod : part))),
      key === 'Space' ? ' ' : key,
    ),
  );
}

/** The bindings of a board and the ones two commands asked for. */
export interface Keymap {
  readonly commands: ReadonlyMap<string, KanbanCommandId>;
  readonly conflicts: readonly {
    readonly binding: string;
    readonly commandIds: readonly KanbanCommandId[];
  }[];
}

/** Returns the default bindings of the commands the app did not rebind. */
function getDefaults(
  options: KanbanKeyboardOptions,
): Map<string, KanbanCommandId> {
  const commands = new Map<string, KanbanCommandId>();
  const enter = options.interiorFocusKey;
  for (const [id, keys] of Object.entries(DEFAULT_KEYS)) {
    const commandId = id as KanbanCommandId;
    if (options.keymap?.[commandId] !== undefined) continue;
    for (const text of keys)
      for (const binding of getBindings(text, ['Ctrl', 'Meta']))
        commands.set(binding, commandId);
  }
  if (enter && options.keymap?.['card.enter'] === undefined)
    commands.set(enter, 'card.enter');
  return commands;
}

/** Builds the bindings of a board's options; a taken key stays unless `keymapOverride`. */
function createKeymap(options: KanbanKeyboardOptions): Keymap {
  const commands = getDefaults(options);
  const conflicts: Keymap['conflicts'][number][] = [];
  const platform = navigator.platform || navigator.userAgent;
  const mod = isApplePlatform(platform) ? 'Meta' : 'Ctrl';
  for (const [id, value] of Object.entries(options.keymap ?? {})) {
    const commandId = id as KanbanCommandId;
    for (const text of [value || []].flat())
      for (const binding of getBindings(text, [mod])) {
        const taken = commands.get(binding);
        if (taken && taken !== commandId) {
          conflicts.push({ binding, commandIds: [taken, commandId] });
          if (!options.keymapOverride) continue;
        }
        commands.set(binding, commandId);
      }
  }
  return { commands, conflicts };
}

const keymaps = new WeakMap<KanbanKeyboardOptions, Keymap>();
const standard: KanbanKeyboardOptions = {};

/** Returns the bindings of a board, telling the app once about the taken keys. */
export function getKeymap(host: KanbanHost): Keymap {
  const options = host.keyboard ?? standard;
  let keymap = keymaps.get(options);
  if (keymap) return keymap;
  keymaps.set(options, (keymap = createKeymap(options)));
  for (const conflict of keymap.conflicts)
    host.emit('keymap-conflict', conflict);
  return keymap;
}
