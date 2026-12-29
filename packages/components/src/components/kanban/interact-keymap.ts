import { isApplePlatform } from '../../controllers/platform.js';
import type { KanbanHost } from './kanban-host.js';
import { KANBAN_DEFAULT_KEYS } from './keymap-defaults.js';
import type { KanbanCommandId, KanbanKeyboardOptions } from './kanban-types.js';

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
    readonly reason?: 'reserved';
  }[];
}

/** Keys the browser and the board keep: no command can take or give them away. */
const RESERVED = /(^|\+)(Tab|Escape)$/;
const FIXED: KanbanCommandId = 'selection.clear';

/** Returns the keys the app asked for a command, or nothing when it cannot. */
function getAsked(
  options: KanbanKeyboardOptions,
  commandId: KanbanCommandId,
): string | readonly string[] | false | undefined {
  return commandId === FIXED ? undefined : options.keymap?.[commandId];
}

/** Returns what `Mod` stands for: Cmd on a Mac, Ctrl elsewhere. */
function getModifier(options: KanbanKeyboardOptions): 'Meta' | 'Ctrl' {
  const chosen = options.platform ?? 'auto';
  if (chosen !== 'auto') return chosen === 'mac' ? 'Meta' : 'Ctrl';
  const platform = navigator.platform || navigator.userAgent;
  return isApplePlatform(platform) ? 'Meta' : 'Ctrl';
}

/** Returns the default bindings of the commands the app did not rebind. */
function getDefaults(
  options: KanbanKeyboardOptions,
): Map<string, KanbanCommandId> {
  // With no platform named, either modifier answers the defaults.
  const mods =
    (options.platform ?? 'auto') === 'auto'
      ? ['Ctrl', 'Meta']
      : [getModifier(options)];
  const commands = new Map<string, KanbanCommandId>();
  const enter = options.interiorFocusKey;
  for (const [id, keys] of Object.entries(KANBAN_DEFAULT_KEYS)) {
    const commandId = id as KanbanCommandId;
    if (getAsked(options, commandId) !== undefined) continue;
    // Unless the page asks for the move menu, the browser keeps its own.
    if (commandId === 'card.moveMenu' && !options.moveMenu?.button) continue;
    for (const text of keys)
      for (const binding of getBindings(text, mods))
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
  const mod = getModifier(options);
  for (const [id, value] of Object.entries(options.keymap ?? {})) {
    const commandId = id as KanbanCommandId;
    for (const text of [value || []].flat())
      for (const binding of getBindings(text, [mod])) {
        if (commandId === FIXED || RESERVED.test(binding)) {
          conflicts.push({
            binding,
            commandIds: [commandId],
            reason: 'reserved',
          });
          continue;
        }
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
