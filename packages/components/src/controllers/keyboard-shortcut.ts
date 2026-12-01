import { type ReactiveController } from 'lit';
import { type ControllerHost } from './focus-utils.js';
import { isApplePlatform, parseShortcut } from './platform.js';

type ShortcutAction = (event: KeyboardEvent) => void;

function normalize(shortcut: string, apple: boolean): string {
  const { modifiers, key } = parseShortcut(shortcut, apple);
  return [...modifiers, key].join('+');
}

/** Adds declarative keyboard shortcuts scoped to a Lit host. */
export class KeyboardShortcutController implements ReactiveController {
  private readonly bindings = new Map<string, ShortcutAction>();

  constructor(
    private readonly host: ControllerHost,
    bindings: Readonly<Record<string, ShortcutAction>>,
    options: { platform?: string; development?: boolean } = {},
  ) {
    const platform =
      options.platform ??
      host.ownerDocument.defaultView?.navigator.platform ??
      '';
    const apple = isApplePlatform(platform);
    for (const [shortcut, action] of Object.entries(bindings)) {
      const key = normalize(shortcut, apple);
      if (this.bindings.has(key)) {
        if (options.development)
          console.warn(`Duplicate WarUI keyboard shortcut: ${shortcut}`);
        continue;
      }
      this.bindings.set(key, action);
    }
    host.addController(this);
  }

  hostConnected(): void {
    this.host.addEventListener('keydown', this.handleKey);
  }

  hostDisconnected(): void {
    this.host.removeEventListener('keydown', this.handleKey);
  }

  private readonly handleKey = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || event.isComposing) return;
    const modifiers = [
      ...(event.altKey ? ['alt'] : []),
      ...(event.ctrlKey ? ['ctrl'] : []),
      ...(event.metaKey ? ['meta'] : []),
      ...(event.shiftKey ? ['shift'] : []),
    ];
    // The space bar reports " ", which a "Space" shortcut normalises to "space".
    const key = event.key === ' ' ? 'space' : event.key.toLowerCase();
    const action = this.bindings.get([...modifiers, key].join('+'));
    if (action) {
      event.preventDefault();
      action(event);
    }
  };
}