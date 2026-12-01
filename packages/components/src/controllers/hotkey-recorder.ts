import { type ReactiveController } from 'lit';
import { type ControllerHost } from './focus-utils.js';
import { isApplePlatform, parseShortcut } from './platform.js';

export type Hotkeys = Readonly<Record<string, string>>;

export interface HotkeysChangeDetail {
  previous: Hotkeys;
  current: Hotkeys;
}

/** Rejection reason when the user presses Escape while recording. */
export class HotkeyRecordingCancelled extends Error {
  constructor() {
    super('Hotkey recording cancelled');
    this.name = 'HotkeyRecordingCancelled';
  }
}

export interface RecordHotkeyOptions {
  /** Binding being edited. Chords used by any other binding are rejected as conflicts. */
  name?: string;
  /** Return a message to reject a chord (for example F22 reserved chords). Recording continues. */
  validate?: (chord: string) => string | undefined;
  /** Receives inline feedback for a rejected chord. */
  onInvalid?: (message: string) => void;
  /** Receives state messages for a live region, such as "Recording, press keys". */
  announce?: (message: string) => void;
}

export interface HotkeyControllerOptions {
  /** Binding names and their default chords, for example { open: 'Mod+K' }. */
  defaults: Hotkeys;
  /** localStorage key (hotkeyStorageKey). Nothing is persisted when undefined. */
  storageKey?: () => string | undefined;
  /** Storage override. Defaults to the window's localStorage when available. */
  storage?: () => Storage | undefined;
  platform?: string;
}

const MODIFIER_KEYS = new Set(['Alt', 'AltGraph', 'Control', 'Meta', 'Shift', 'OS']);

/**
 * Builds a normalised chord such as "Mod+Shift+P" from a keydown event. "Mod" is
 * Meta on Apple platforms and Control elsewhere. Returns undefined for a
 * modifier-only press.
 */
export function chordFromEvent(
  event: KeyboardEvent,
  apple: boolean,
): string | undefined {
  if (MODIFIER_KEYS.has(event.key)) return undefined;
  const parts: string[] = [];
  if (apple ? event.metaKey : event.ctrlKey) parts.push('Mod');
  if (apple && event.ctrlKey) parts.push('Ctrl');
  if (event.altKey) parts.push('Alt');
  if (event.shiftKey) parts.push('Shift');
  if (!apple && event.metaKey) parts.push('Meta');
  const key =
    event.key === ' '
      ? 'Space'
      : event.key.length === 1
        ? event.key.toUpperCase()
        : event.key;
  return [...parts, key].join('+');
}

function isValidChord(chord: unknown): chord is string {
  if (typeof chord !== 'string') return false;
  try {
    parseShortcut(chord, false);
    return true;
  } catch {
    return false;
  }
}

/** Holds user-rebindable hotkeys, persists them, and records new chords. */
export class HotkeyController implements ReactiveController {
  private current: Hotkeys;
  private readonly apple: boolean;
  private cancelRecording?: () => void;

  constructor(
    private readonly host: ControllerHost,
    private readonly options: HotkeyControllerOptions,
  ) {
    this.current = Object.freeze({ ...options.defaults });
    this.apple = isApplePlatform(
      options.platform ??
        host.ownerDocument.defaultView?.navigator.platform ??
        '',
    );
    host.addController(this);
  }

  get hotkeys(): Hotkeys {
    return this.current;
  }

  /** True while a recording is in progress. Hosts with their own listeners should ignore keys then. */
  get isRecording(): boolean {
    return this.cancelRecording !== undefined;
  }

  /** Applies bindings, persists them when a storage key is set, and fires war-hotkeys-change. */
  setHotkeys(next: Partial<Record<string, string>>): void {
    const merged: Record<string, string> = { ...this.current };
    for (const [name, chord] of Object.entries(next)) {
      if (chord === undefined) continue;
      if (!(name in this.options.defaults))
        throw new TypeError(`Unknown hotkey: ${name}`);
      parseShortcut(chord, this.apple);
      merged[name] = chord;
    }
    this.apply(merged, true);
  }

  /** Restores the defaults and removes the persisted value. */
  resetHotkeys(): void {
    const key = this.options.storageKey?.();
    if (key) {
      try {
        this.storage()?.removeItem(key);
      } catch {
        // Storage is unavailable.
      }
    }
    this.apply({ ...this.options.defaults }, false);
  }

  /**
   * Captures the next chord. Resolves with a normalised chord, or rejects with
   * HotkeyRecordingCancelled on Escape. Modifier-only presses are ignored. Keys
   * are swallowed in the capture phase, so global hotkeys stay suspended until
   * recording ends.
   */
  recordHotkey(options: RecordHotkeyOptions = {}): Promise<string> {
    this.cancelRecording?.();
    const document = this.host.ownerDocument;
    return new Promise<string>((resolve, reject) => {
      const stop = (): void => {
        document.removeEventListener('keydown', onKey, true);
        this.cancelRecording = undefined;
      };
      const onKey = (event: KeyboardEvent): void => {
        if (event.isComposing) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        if (event.repeat) return;
        if (event.key === 'Escape') {
          stop();
          options.announce?.('Recording cancelled');
          reject(new HotkeyRecordingCancelled());
          return;
        }
        const chord = chordFromEvent(event, this.apple);
        if (!chord) return;
        const problem =
          event.key === '+'
            ? 'The + key cannot be bound'
            : (options.validate?.(chord) ?? this.conflict(chord, options.name));
        if (problem) {
          options.onInvalid?.(problem);
          options.announce?.(problem);
          return;
        }
        stop();
        options.announce?.(`Recorded ${chord}`);
        resolve(chord);
      };
      this.cancelRecording = () => {
        stop();
        options.announce?.('Recording cancelled');
        reject(new HotkeyRecordingCancelled());
      };
      document.addEventListener('keydown', onKey, true);
      options.announce?.('Recording, press keys');
    });
  }

  hostConnected(): void {
    this.load();
  }

  hostDisconnected(): void {
    this.cancelRecording?.();
  }

  private canonical(chord: string): string {
    const { modifiers, key } = parseShortcut(chord, this.apple);
    return [...modifiers, key].join('+');
  }

  private conflict(chord: string, name?: string): string | undefined {
    const wanted = this.canonical(chord);
    for (const [other, existing] of Object.entries(this.current))
      if (other !== name && this.canonical(existing) === wanted)
        return `Already used by "${other}"`;
    return undefined;
  }

  private storage(): Storage | undefined {
    try {
      return (
        this.options.storage?.() ??
        this.host.ownerDocument.defaultView?.localStorage
      );
    } catch {
      return undefined;
    }
  }

  private load(): void {
    const key = this.options.storageKey?.();
    if (!key) return;
    try {
      const raw = this.storage()?.getItem(key);
      if (!raw) return;
      const parsed: unknown = JSON.parse(raw);
      if (typeof parsed !== 'object' || parsed === null) return;
      const next: Record<string, string> = { ...this.current };
      for (const [name, chord] of Object.entries(parsed))
        if (name in this.options.defaults && isValidChord(chord))
          next[name] = chord;
      this.apply(next, false);
    } catch {
      // Unreadable or unavailable storage keeps the current bindings.
    }
  }

  private apply(next: Hotkeys, persist: boolean): void {
    const previous = this.current;
    const names = new Set([...Object.keys(previous), ...Object.keys(next)]);
    if ([...names].every((name) => previous[name] === next[name])) return;
    this.current = Object.freeze({ ...next });
    if (persist) {
      const key = this.options.storageKey?.();
      if (key) {
        try {
          this.storage()?.setItem(key, JSON.stringify(this.current));
        } catch {
          // Private mode or quota errors must not break rebinding.
        }
      }
    }
    this.host.dispatchEvent(
      new CustomEvent<HotkeysChangeDetail>('war-hotkeys-change', {
        detail: { previous, current: this.current },
        bubbles: true,
        composed: true,
      }),
    );
  }
}