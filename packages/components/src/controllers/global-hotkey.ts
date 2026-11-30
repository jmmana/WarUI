import { type ReactiveController } from 'lit';
import { type ControllerHost } from './focus-utils.js';
import {
  isApplePlatform,
  parseShortcut,
  type ShortcutModifier,
} from './platform.js';

export type HotkeyIgnoreReason =
  'disabled' | 'composing' | 'editable' | 'filtered';

export interface GlobalHotkeyOptions {
  /** Shortcuts such as "Mod+K", "Mod+Shift+P" or the bare key "/". */
  hotkeys: readonly string[];
  onHotkey: (shortcut: string, event: KeyboardEvent) => void;
  /** Diagnostics: called with the reason whenever a matching key press is ignored. */
  onIgnored?: (reason: HotkeyIgnoreReason, event: KeyboardEvent) => void;
  /** Defaults to true. */
  hotkeysEnabled?: boolean;
  /** Return false to ignore the hotkey. A throwing filter is treated as allow. */
  hotkeyFilter?: (event: KeyboardEvent) => boolean;
  /** Ignore hotkeys without Ctrl/Alt/Meta when the target is editable. Defaults to true. */
  ignoreInEditable?: boolean;
  /** Extra selector that is treated like an editable target. */
  ignoreSelector?: string;
  platform?: string;
}

interface Binding {
  shortcut: string;
  modifiers: readonly ShortcutModifier[];
  key: string;
}

const NON_TEXT_INPUTS = new Set([
  'button',
  'checkbox',
  'color',
  'file',
  'hidden',
  'image',
  'radio',
  'range',
  'reset',
  'submit',
]);

/**
 * Returns true when typing into the target would insert text: a text-like input,
 * a textarea, a select, a contenteditable element, or a match for ignoreSelector.
 * Read-only and disabled fields are not editable. Pass composedPath()[0] to see
 * through open shadow roots.
 */
export function isEditableTarget(
  target: EventTarget | null,
  ignoreSelector?: string,
): boolean {
  if (!(target instanceof Element)) return false;
  if (ignoreSelector) {
    try {
      if (target.closest(ignoreSelector)) return true;
    } catch {
      // An invalid selector is ignored rather than breaking keyboard handling.
    }
  }
  if (target instanceof HTMLSelectElement) return true;
  if (target instanceof HTMLTextAreaElement)
    return !target.readOnly && !target.disabled;
  if (target instanceof HTMLInputElement)
    return (
      !NON_TEXT_INPUTS.has(target.type) && !target.readOnly && !target.disabled
    );
  const editable = target.closest('[contenteditable]');
  return (
    target.isContentEditable === true ||
    (editable !== null && editable.getAttribute('contenteditable') !== 'false')
  );
}

/**
 * Document-level hotkeys with an editable-target guard, a runtime enable flag,
 * a filter predicate and IME-composition safety. Handled events are
 * preventDefault()ed so the triggering character is never inserted.
 */
export class GlobalHotkeyController implements ReactiveController {
  private readonly bindings: Binding[];
  private enabled: boolean;
  ignoreInEditable: boolean;
  ignoreSelector: string | undefined;
  hotkeyFilter: ((event: KeyboardEvent) => boolean) | undefined;

  constructor(
    private readonly host: ControllerHost,
    private readonly options: GlobalHotkeyOptions,
  ) {
    const platform =
      options.platform ??
      host.ownerDocument.defaultView?.navigator.platform ??
      '';
    const apple = isApplePlatform(platform);
    this.bindings = options.hotkeys.map((shortcut) => ({
      shortcut,
      ...parseShortcut(shortcut, apple),
    }));
    this.enabled = options.hotkeysEnabled ?? true;
    this.ignoreInEditable = options.ignoreInEditable ?? true;
    this.ignoreSelector = options.ignoreSelector;
    this.hotkeyFilter = options.hotkeyFilter;
    host.addController(this);
  }

  get hotkeysEnabled(): boolean {
    return this.enabled;
  }

  setHotkeysEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  hostConnected(): void {
    this.host.ownerDocument.addEventListener('keydown', this.handleKey);
  }

  hostDisconnected(): void {
    this.host.ownerDocument.removeEventListener('keydown', this.handleKey);
  }

  private find(event: KeyboardEvent): Binding | undefined {
    const key = event.key.toLowerCase();
    const held = [
      ...(event.altKey ? ['alt'] : []),
      ...(event.ctrlKey ? ['ctrl'] : []),
      ...(event.metaKey ? ['meta'] : []),
      ...(event.shiftKey ? ['shift'] : []),
    ].join('+');
    // Non-letter characters such as "/" may need Shift on some layouts.
    const shiftTolerant = key.length === 1 && key.toLowerCase() === key.toUpperCase();
    return this.bindings.find((binding) => {
      if (binding.key !== key) return false;
      if (binding.modifiers.length === 0 && shiftTolerant)
        return !event.altKey && !event.ctrlKey && !event.metaKey;
      return binding.modifiers.join('+') === held;
    });
  }

  private readonly handleKey = (event: KeyboardEvent): void => {
    if (event.defaultPrevented) return;
    const binding = this.find(event);
    if (!binding) return;
    const ignore = (reason: HotkeyIgnoreReason): void =>
      this.options.onIgnored?.(reason, event);
    if (!this.enabled) return ignore('disabled');
    if (event.isComposing || event.keyCode === 229) return ignore('composing');
    const chord = event.ctrlKey || event.altKey || event.metaKey;
    if (
      !chord &&
      this.ignoreInEditable &&
      isEditableTarget(
        event.composedPath()[0] ?? event.target,
        this.ignoreSelector,
      )
    )
      return ignore('editable');
    if (this.hotkeyFilter) {
      let allowed = true;
      try {
        allowed = this.hotkeyFilter(event);
      } catch (error) {
        console.warn('WarUI hotkeyFilter threw; allowing the hotkey', error);
      }
      if (!allowed) return ignore('filtered');
    }
    event.preventDefault();
    this.options.onHotkey(binding.shortcut, event);
  };
}