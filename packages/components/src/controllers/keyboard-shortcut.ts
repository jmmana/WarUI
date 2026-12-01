import { type ReactiveController } from 'lit';
import { type ControllerHost } from './focus-utils.js';
import {
  normalizeHotkey,
  type HotkeyRegistration,
  type HotkeyRegistry,
} from './hotkey-diagnostics.js';
import { isApplePlatform, parseShortcut } from './platform.js';

type ShortcutAction = (event: KeyboardEvent) => void;

function normalize(shortcut: string, apple: boolean): string {
  const { modifiers, key } = parseShortcut(shortcut, apple);
  return [...modifiers, key].join('+');
}

export interface KeyboardShortcutOptions {
  platform?: string;
  development?: boolean;
  /** Reports bindings to a registry for conflict detection and inspection. */
  diagnostics?: HotkeyRegistry;
  /** Set when users can turn bare-key bindings off (WCAG 2.1.4). */
  canDisable?: boolean;
}

/** Adds declarative keyboard shortcuts scoped to a Lit host. */
export class KeyboardShortcutController implements ReactiveController {
  private readonly bindings = new Map<string, ShortcutAction>();
  private readonly shortcuts: string[] = [];
  private readonly apple: boolean;
  private registrations: HotkeyRegistration[] = [];

  constructor(
    private readonly host: ControllerHost,
    bindings: Readonly<Record<string, ShortcutAction>>,
    private readonly options: KeyboardShortcutOptions = {},
  ) {
    const platform =
      options.platform ??
      host.ownerDocument.defaultView?.navigator.platform ??
      '';
    const apple = isApplePlatform(platform);
    this.apple = apple;
    for (const [shortcut, action] of Object.entries(bindings)) {
      const key = options.diagnostics
        ? normalizeHotkey(shortcut, apple)
        : normalize(shortcut, apple);
      if (this.bindings.has(key)) {
        if (options.development)
          console.warn(`Duplicate WarUI keyboard shortcut: ${shortcut}`);
        continue;
      }
      this.bindings.set(key, action);
      this.shortcuts.push(shortcut);
    }
    host.addController(this);
  }

  hostConnected(): void {
    this.host.addEventListener('keydown', this.handleKey);
    const { diagnostics } = this.options;
    if (!diagnostics) return;
    this.disposeRegistrations();
    this.registrations = this.shortcuts.map((shortcut) =>
      diagnostics.register(this.host, shortcut, {
        apple: this.apple,
        devWarnings: this.options.development,
        canDisable: this.options.canDisable,
      }),
    );
  }

  hostDisconnected(): void {
    this.host.removeEventListener('keydown', this.handleKey);
    this.disposeRegistrations();
  }

  /** Removes the listener and every binding. The controller stays inert afterwards. */
  destroy(): void {
    this.hostDisconnected();
    this.bindings.clear();
    this.shortcuts.length = 0;
  }

  private disposeRegistrations(): void {
    for (const registration of this.registrations) registration.dispose();
    this.registrations = [];
  }

  private readonly handleKey = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || event.isComposing) return;
    const modifiers = [
      ...(event.altKey ? ['alt'] : []),
      ...(event.ctrlKey ? ['ctrl'] : []),
      ...(event.metaKey ? ['meta'] : []),
      ...(event.shiftKey ? ['shift'] : []),
    ];
    const action = this.bindings.get(
      [...modifiers, event.key.toLowerCase()].join('+'),
    );
    if (action) {
      event.preventDefault();
      action(event);
    }
  };
}