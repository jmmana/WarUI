import { parseShortcut } from './platform.js';

/** Anything that can receive the conflict event, usually a Lit host. */
export interface HotkeyOwner {
  dispatchEvent(event: Event): boolean;
}

export type HotkeyWarningKind = 'duplicate' | 'reserved' | 'bare-key';

export interface HotkeyWarning {
  kind: HotkeyWarningKind;
  /** The binding as the developer wrote it. */
  shortcut: string;
  /** The canonical form, for example "meta+k". */
  normalized: string;
  message: string;
  /** Every instance involved in the warning. */
  instances: readonly HotkeyOwner[];
}

export interface ActiveHotkey {
  shortcut: string;
  normalized: string;
  owner: HotkeyOwner;
}

export interface HotkeyRegisterOptions {
  /** Whether "Mod" resolves to Meta (true) or Control (false). */
  apple: boolean;
  /** Emit warnings, console output and war-hotkey-conflict. Off by default. */
  devWarnings?: boolean;
  /** Set when users have a way to turn bare-key bindings off (WCAG 2.1.4). */
  canDisable?: boolean;
}

export interface HotkeyRegistration {
  warnings: readonly HotkeyWarning[];
  dispose(): void;
}

const NOT_A_KEY = new Set([
  'mod',
  'ctrl',
  'control',
  'alt',
  'option',
  'meta',
  'cmd',
  'shift',
]);

/** Browser-reserved chords. Pages cannot intercept these reliably. */
const RESERVED = [
  'Mod+T',
  'Mod+N',
  'Mod+W',
  'Mod+Shift+T',
  'Mod+Shift+N',
  'Mod+Shift+W',
  'Ctrl+Tab',
  'Ctrl+Shift+Tab',
  'Ctrl+PageUp',
  'Ctrl+PageDown',
];

/**
 * Validates and normalises a hotkey such as "mod+K" or "Mod+Shift+P".
 * Throws a TypeError that names the offending token for malformed input.
 */
export function normalizeHotkey(shortcut: string, apple: boolean): string {
  if (!shortcut.trim()) throw new TypeError('Invalid hotkey: it is empty');
  const tokens = shortcut.split('+');
  tokens.forEach((token, index) => {
    if (!token.trim())
      throw new TypeError(
        `Invalid hotkey "${shortcut}": empty token at position ${index + 1}`,
      );
  });
  const last = (tokens.at(-1) ?? '').trim();
  if (NOT_A_KEY.has(last.toLowerCase()))
    throw new TypeError(
      `Invalid hotkey "${shortcut}": "${last}" is a modifier, not a key`,
    );
  const { modifiers, key } = parseShortcut(shortcut, apple);
  return [...modifiers, key].join('+');
}

function reservedHotkeys(apple: boolean): Set<string> {
  return new Set(RESERVED.map((chord) => normalizeHotkey(chord, apple)));
}

function isBareKey(normalized: string): boolean {
  const parts = normalized.split('+');
  const key = parts.at(-1) ?? '';
  return key.length === 1 && parts.slice(0, -1).every((m) => m === 'shift');
}

/** Tracks active hotkeys so duplicates and risky bindings can be reported. */
export class HotkeyRegistry {
  private readonly entries = new Set<ActiveHotkey>();

  register(
    owner: HotkeyOwner,
    shortcut: string,
    options: HotkeyRegisterOptions,
  ): HotkeyRegistration {
    const normalized = normalizeHotkey(shortcut, options.apple);
    const warnings: HotkeyWarning[] = [];
    if (options.devWarnings) {
      const warn = (
        kind: HotkeyWarningKind,
        message: string,
        instances: readonly HotkeyOwner[] = [owner],
      ): void => {
        warnings.push({ kind, shortcut, normalized, message, instances });
      };
      const others = [...this.entries].filter(
        (entry) => entry.normalized === normalized,
      );
      if (others.length) {
        const instances = [...new Set([...others.map((e) => e.owner), owner])];
        warn(
          'duplicate',
          `Duplicate hotkey "${shortcut}" (${normalized}): already bound by ${others.length} other binding(s).`,
          instances,
        );
        for (const instance of instances) {
          instance.dispatchEvent(
            new CustomEvent('war-hotkey-conflict', {
              detail: { shortcut: normalized, instances },
              bubbles: true,
              composed: true,
            }),
          );
        }
      }
      if (reservedHotkeys(options.apple).has(normalized))
        warn(
          'reserved',
          `Hotkey "${shortcut}" is reserved by the browser; pages cannot intercept it reliably.`,
        );
      if (!options.canDisable && isBareKey(normalized))
        warn(
          'bare-key',
          `Hotkey "${shortcut}" is a bare-key binding with no way to disable it (WCAG 2.1.4).`,
        );
      for (const warning of warnings)
        console.warn(`WarUI hotkey: ${warning.message}`);
    }
    const entry: ActiveHotkey = { shortcut, normalized, owner };
    this.entries.add(entry);
    return {
      warnings,
      dispose: () => {
        this.entries.delete(entry);
      },
    };
  }

  /** Returns every active binding for inspection. */
  getActiveHotkeys(): readonly ActiveHotkey[] {
    return [...this.entries].map((entry) => ({ ...entry }));
  }
}

const registries = new WeakMap<Document, HotkeyRegistry>();

/** Returns the shared registry for a document. */
export function hotkeyRegistryFor(document: Document): HotkeyRegistry {
  let registry = registries.get(document);
  if (!registry) {
    registry = new HotkeyRegistry();
    registries.set(document, registry);
  }
  return registry;
}