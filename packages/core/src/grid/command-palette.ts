import type { Command, CommandKit } from './command-kit.js';

export interface PaletteEntry { readonly label: string; readonly command: Command }
export interface PaletteOptions {
  readonly entries: readonly PaletteEntry[];
  readonly enabled?: boolean;
  /** Default 'Mod+K'. Conflicts with reserved shortcuts are rejected. */
  readonly shortcut?: string;
  readonly reservedShortcuts?: readonly string[];
  readonly onPaletteCommand?: (info: { readonly label: string; readonly ok: boolean; readonly message: string }) => void;
}

const defaultReserved = ['Mod+C', 'Mod+V', 'Mod+X', 'Mod+A', 'Mod+Z', 'Mod+Y', 'Mod+F', 'Mod+S', 'Enter', 'Escape', 'Tab', 'F2'];
const norm = (s: string) => s.replace(/\s+/g, '').toLowerCase().split('+').sort().join('+');

/** Keyboard command palette. Works without AI; every entry is schema-validated by the command kit before it runs. */
export function mountCommandPalette<TRow extends object>(container: HTMLElement, kit: CommandKit<TRow>, options: PaletteOptions): { open(): void; close(): void; destroy(): void; getShortcut(): string } {
  const shortcut = options.shortcut ?? 'Mod+K';
  const reserved = (options.reservedShortcuts ?? defaultReserved).map(norm);
  if (reserved.includes(norm(shortcut))) throw new RangeError(`shortcut "${shortcut}" conflicts with a reserved shortcut`);
  const doc = container.ownerDocument;
  const root = doc.createElement('div');
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-label', 'Command palette');
  root.hidden = true;
  const input = doc.createElement('input');
  input.type = 'text';
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-label', 'Search commands');
  input.setAttribute('aria-expanded', 'true');
  input.setAttribute('aria-autocomplete', 'list');
  const list = doc.createElement('ul');
  list.setAttribute('role', 'listbox');
  list.id = `palette-${Math.random().toString(36).slice(2, 8)}`;
  input.setAttribute('aria-controls', list.id);
  const status = doc.createElement('output');
  status.setAttribute('aria-label', 'Palette status');
  root.append(input, list, status);
  container.append(root);
  let active = 0;
  let visible: PaletteEntry[] = [];
  let previous: Element | null = null;
  const enabled = options.enabled !== false;

  const render = () => {
    const q = input.value.trim().toLowerCase();
    visible = options.entries.filter((e) => e.label.toLowerCase().includes(q));
    active = Math.min(active, Math.max(0, visible.length - 1));
    list.replaceChildren(...visible.map((e, i) => {
      const li = doc.createElement('li');
      li.setAttribute('role', 'option');
      li.id = `${list.id}-${i}`;
      li.setAttribute('aria-selected', String(i === active));
      li.textContent = e.label;
      li.addEventListener('click', () => { active = i; void run(); });
      return li;
    }));
    input.setAttribute('aria-activedescendant', visible.length ? `${list.id}-${active}` : '');
  };
  const run = async () => {
    const entry = visible[active];
    if (!entry) return;
    const valid = kit.commands.validate(entry.command);
    if (!valid.ok) { const message = valid.errors.map((e) => `${e.pointer} ${e.message}`).join('; '); status.value = `Rejected: ${message}`; options.onPaletteCommand?.({ label: entry.label, ok: false, message }); return; }
    const result = await kit.commands.execute(entry.command);
    const message = result.ok ? 'Done' : result.message;
    status.value = result.ok ? `Ran: ${entry.label}` : `Failed: ${message}`;
    options.onPaletteCommand?.({ label: entry.label, ok: result.ok, message });
    if (result.ok) close();
  };
  const open = () => { if (!enabled) return; previous = doc.activeElement; root.hidden = false; input.value = ''; active = 0; render(); input.focus(); };
  const close = () => { root.hidden = true; (previous as HTMLElement | null)?.focus?.(); };
  input.addEventListener('input', () => { active = 0; render(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); active = Math.min(visible.length - 1, active + 1); render(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); active = Math.max(0, active - 1); render(); }
    else if (e.key === 'Enter') { e.preventDefault(); void run(); }
    else if (e.key === 'Escape') { e.preventDefault(); close(); }
  });
  const want = norm(shortcut);
  const onKey = (e: KeyboardEvent) => {
    const parts = [e.ctrlKey || e.metaKey ? 'mod' : '', e.altKey ? 'alt' : '', e.shiftKey ? 'shift' : '', e.key.toLowerCase()].filter(Boolean);
    if (parts.sort().join('+') === want) { e.preventDefault(); if (root.hidden) open(); else close(); }
  };
  doc.addEventListener('keydown', onKey);
  return { open, close, getShortcut: () => shortcut, destroy() { doc.removeEventListener('keydown', onKey); root.remove(); } };
}

/** The only AI UI of this module: rendered when AI is enabled, removed when it is disabled. */
export function mountAiLauncher<TRow extends object>(container: HTMLElement, kit: CommandKit<TRow>, onOpen: () => void = () => {}): { destroy(): void } {
  const doc = container.ownerDocument;
  let button: HTMLButtonElement | undefined;
  const sync = () => {
    if (kit.ai.isEnabled() && !button) {
      button = doc.createElement('button');
      button.type = 'button';
      button.textContent = 'Ask AI';
      button.addEventListener('click', onOpen);
      container.append(button);
    } else if (!kit.ai.isEnabled() && button) { button.remove(); button = undefined; }
  };
  sync();
  const off = kit.on('aiStateChange', sync);
  return { destroy() { off(); button?.remove(); button = undefined; } };
}
