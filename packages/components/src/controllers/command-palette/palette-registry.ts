import { detectPlatform, parseShortcut } from '../platform.js';

export interface PaletteRegistrationOptions {
  /** Unique id. Generated when omitted. */
  id?: string;
  hotkeys: readonly string[];
  onHotkey: (event: KeyboardEvent) => void;
}

export interface PaletteRegistration {
  readonly id: string;
  /** Removes the instance. Calling it again is a no-op. */
  unregister(): void;
}

interface Entry {
  id: string;
  instance: unknown;
  combos: Set<string>;
  onHotkey: (event: KeyboardEvent) => void;
}

let nextId = 0;

/** Returns collision-free element ids for one palette instance. */
export function paletteIds(id: string): {
  dialog: string;
  input: string;
  list: string;
  option: (index: number) => string;
} {
  return {
    dialog: `${id}-dialog`,
    input: `${id}-input`,
    list: `${id}-list`,
    option: (index) => `${id}-option-${index}`,
  };
}

/**
 * Tracks palette instances and shares one window keydown listener between
 * them. When two instances use the same hotkey, the most recently registered
 * one wins and a warning is logged.
 */
export class PaletteRegistry {
  private readonly entries: Entry[] = [];
  private readonly apple: boolean;

  constructor(private readonly win: Window) {
    this.apple = detectPlatform(win) === 'mac';
  }

  register(
    instance: unknown,
    options: PaletteRegistrationOptions,
  ): PaletteRegistration {
    const id = options.id ?? this.generateId();
    if (this.has(id))
      throw new Error(`Duplicate WarUI command palette id: ${id}`);
    const combos = new Map<string, string>();
    for (const hotkey of options.hotkeys) {
      const { modifiers, key } = parseShortcut(hotkey, this.apple);
      combos.set([...modifiers, key].join('+'), hotkey);
    }
    for (const [combo, hotkey] of combos) {
      const other = [...this.entries]
        .reverse()
        .find((entry) => entry.combos.has(combo));
      if (other)
        console.warn(
          `WarUI command palette "${id}" overrides hotkey ${hotkey} of "${other.id}"`,
        );
    }
    const entry: Entry = {
      id,
      instance,
      combos: new Set(combos.keys()),
      onHotkey: options.onHotkey,
    };
    this.entries.push(entry);
    if (this.entries.length === 1)
      this.win.addEventListener('keydown', this.handleKey);
    return {
      id,
      unregister: () => this.remove(entry),
    };
  }

  getInstance<T = unknown>(id: string): T | undefined {
    return this.entries.find((entry) => entry.id === id)?.instance as
      | T
      | undefined;
  }

  get size(): number {
    return this.entries.length;
  }

  private has(id: string): boolean {
    return this.entries.some((entry) => entry.id === id);
  }

  private generateId(): string {
    let id: string;
    do id = `war-command-palette-${++nextId}`;
    while (this.has(id));
    return id;
  }

  private remove(entry: Entry): void {
    const index = this.entries.indexOf(entry);
    if (index < 0) return;
    this.entries.splice(index, 1);
    if (this.entries.length === 0)
      this.win.removeEventListener('keydown', this.handleKey);
  }

  private readonly handleKey = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || event.isComposing) return;
    const modifiers = [
      ...(event.altKey ? ['alt'] : []),
      ...(event.ctrlKey ? ['ctrl'] : []),
      ...(event.metaKey ? ['meta'] : []),
      ...(event.shiftKey ? ['shift'] : []),
    ];
    const combo = [...modifiers, event.key.toLowerCase()].join('+');
    for (let index = this.entries.length - 1; index >= 0; index--) {
      const entry = this.entries[index];
      if (entry?.combos.has(combo)) {
        event.preventDefault();
        entry.onHotkey(event);
        return;
      }
    }
  };
}

const registries = new WeakMap<Window, PaletteRegistry>();

/** Returns the shared registry for a window. */
export function registryFor(win: Window = window): PaletteRegistry {
  let registry = registries.get(win);
  if (!registry) {
    registry = new PaletteRegistry(win);
    registries.set(win, registry);
  }
  return registry;
}

/** Looks up a palette instance by id. */
export function getInstance<T = unknown>(
  id: string,
  win: Window = window,
): T | undefined {
  return registryFor(win).getInstance<T>(id);
}