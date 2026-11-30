import { type ReactiveController } from 'lit';
import { type ControllerHost } from './focus-utils.js';

type ShortcutAction = (event: KeyboardEvent) => void;

function normalize(parts: readonly string[], apple: boolean): string {
  const key = parts.at(-1)?.trim();
  if (!key) throw new TypeError('Shortcut requires a key');
  const aliases: Record<string, string> = {
    mod: apple ? 'meta' : 'ctrl',
    control: 'ctrl',
    cmd: 'meta',
    option: 'alt',
  };
  const flags = parts.slice(0, -1).map((flag) => {
    const lower = flag.trim().toLowerCase();
    const resolved = aliases[lower] ?? lower;
    if (!['alt', 'ctrl', 'meta', 'shift'].includes(resolved))
      throw new TypeError(`Unknown modifier: ${flag}`);
    return resolved;
  });
  return [...new Set(flags)].sort().concat(key.toLowerCase()).join('+');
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
    const apple = /mac|iphone|ipad|ipod/i.test(platform);
    for (const [shortcut, action] of Object.entries(bindings)) {
      const key = normalize(shortcut.split('+'), apple);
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
    const action = this.bindings.get(
      [...modifiers, event.key.toLowerCase()].join('+'),
    );
    if (action) {
      event.preventDefault();
      action(event);
    }
  };
}
