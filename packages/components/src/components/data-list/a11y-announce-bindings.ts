// ---------------------------------------------------------------- announcements

export interface WarDataListAnnouncement {
  message: string;
  politeness: 'polite' | 'assertive';
}


/** Debounces and de-duplicates messages; assertive messages replace the pending polite one. */
export class WarDataListAnnouncer {
  private pending?: WarDataListAnnouncement;
  private lastText = '';
  private lastAt = 0;
  debounce: number;
  disabled = false;
  constructor(debounce = 150) {
    this.debounce = debounce;
  }
  announce(
    message: string,
    politeness: 'polite' | 'assertive' = 'polite',
  ): void {
    if (this.disabled || !message) return;
    if (this.pending?.politeness === 'assertive' && politeness === 'polite')
      return;
    this.pending = { message, politeness };
  }
  /** Releases the pending message once the debounce window has passed. */
  flush(now = Date.now(), force = false): WarDataListAnnouncement | undefined {
    const pending = this.pending;
    if (!pending) return undefined;
    if (
      !force &&
      now - this.lastAt < this.debounce &&
      pending.politeness === 'polite'
    )
      return undefined;
    this.pending = undefined;
    // Repeating an identical message needs a changed text node, so alternate a zero-width suffix.
    const same = pending.message === this.lastText.replace(/​$/, '');
    const text =
      same && !this.lastText.endsWith('​')
        ? `${pending.message}​`
        : pending.message;
    this.lastText = text;
    this.lastAt = now;
    return { message: text, politeness: pending.politeness };
  }
}


// ---------------------------------------------------------------------- keymap

export interface WarDataListBinding {
  key: string;
  ctrl: boolean;
  alt: boolean;
  shift: boolean;
  meta: boolean;
}


export function parseBinding(text: string): WarDataListBinding {
  const parts = text.split('+').map((p) => p.trim());
  const key = parts[parts.length - 1]!;
  const mods = new Set(parts.slice(0, -1).map((m) => m.toLowerCase()));
  return {
    key: key.length === 1 ? key.toLowerCase() : key,
    ctrl: mods.has('ctrl') || mods.has('control'),
    alt: mods.has('alt') || mods.has('option'),
    shift: mods.has('shift'),
    meta: mods.has('meta') || mods.has('cmd') || mods.has('command'),
  };
}


export function matchesBinding(
  binding: WarDataListBinding,
  event: {
    key: string;
    ctrlKey: boolean;
    altKey: boolean;
    shiftKey: boolean;
    metaKey: boolean;
  },
): boolean {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  return (
    key === binding.key &&
    event.ctrlKey === binding.ctrl &&
    event.altKey === binding.alt &&
    event.shiftKey === binding.shift &&
    event.metaKey === binding.meta
  );
}


export function bindingId(binding: WarDataListBinding): string {
  return [
    binding.ctrl && 'Ctrl',
    binding.alt && 'Alt',
    binding.shift && 'Shift',
    binding.meta && 'Meta',
    binding.key,
  ]
    .filter(Boolean)
    .join('+');
}


/** Character-only bindings break WCAG 2.1.4 unless they can be turned off. */
export function isCharacterShortcut(binding: WarDataListBinding): boolean {
  return (
    binding.key.length === 1 && !binding.ctrl && !binding.alt && !binding.meta
  );
}


export function findConflicts(
  keymap: Record<string, string>,
): { binding: string; actions: string[] }[] {
  const seen = new Map<string, string[]>();
  for (const [action, text] of Object.entries(keymap)) {
    const id = bindingId(parseBinding(text));
    seen.set(id, [...(seen.get(id) ?? []), action]);
  }
  return [...seen.entries()]
    .filter(([, actions]) => actions.length > 1)
    .map(([binding, actions]) => ({ binding, actions }));
}
