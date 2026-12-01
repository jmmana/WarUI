/** Framework-free helpers for the command palette presentation modes. */

export type PaletteMode = 'modal' | 'inline' | 'popover';

/** An anchor can be an element, a selector, or a callback that returns one. */
export type AnchorSpec =
  | HTMLElement
  | string
  | (() => HTMLElement | null | undefined);

let nextId = 0;

/** Returns a document-unique id so several palettes keep unique ARIA ids. */
export function nextPaletteId(prefix = 'war-command-palette'): string {
  return `${prefix}-${++nextId}`;
}

export function resolveAnchor(
  spec: AnchorSpec | undefined,
  root: { querySelector(selector: string): Element | null },
): HTMLElement | undefined {
  if (!spec) return undefined;
  if (typeof spec === 'string')
    return (root.querySelector(spec) as HTMLElement | null) ?? undefined;
  if (typeof spec === 'function') return spec() ?? undefined;
  return spec;
}

/** Attributes for the palette root. Only modal mode is a dialog. */
export function presentationAttributes(
  mode: PaletteMode,
  ariaLabel?: string,
): Record<string, string> {
  if (mode !== 'modal') return {};
  return {
    role: 'dialog',
    'aria-modal': 'true',
    ...(ariaLabel ? { 'aria-label': ariaLabel } : {}),
  };
}

/** ARIA state for the popover anchor. A text input acts as the combobox. */
export function anchorAttributes(state: {
  combobox: boolean;
  open: boolean;
  controls?: string | undefined;
  activeDescendant?: string | undefined;
}): Record<string, string | undefined> {
  return {
    role: state.combobox ? 'combobox' : undefined,
    'aria-haspopup': state.combobox ? 'listbox' : 'dialog',
    'aria-expanded': String(state.open),
    'aria-controls': state.open ? state.controls : undefined,
    'aria-activedescendant':
      state.open && state.combobox ? state.activeDescendant : undefined,
  };
}

/** Writes attributes; an undefined value removes it, except `role`, which is left alone. */
export function writeAttributes(
  element: Pick<Element, 'setAttribute' | 'removeAttribute'>,
  attributes: Readonly<Record<string, string | undefined>>,
): void {
  for (const [name, value] of Object.entries(attributes)) {
    if (value !== undefined) element.setAttribute(name, value);
    else if (name !== 'role') element.removeAttribute(name);
  }
}

export interface OpenStateOptions {
  mode: () => PaletteMode;
  /** Controlled value. Return undefined for an uncontrolled palette. */
  controlled: () => boolean | undefined;
  defaultOpen?: boolean | undefined;
  onChange: (open: boolean) => void;
}

/**
 * Open state with controlled and uncontrolled semantics.
 * `onChange` fires once per requested transition. A controlled palette never
 * flips by itself; it only reports the request. Inline mode is always open.
 */
export class OpenState {
  private internal: boolean;

  constructor(private readonly options: OpenStateOptions) {
    this.internal = options.defaultOpen ?? false;
  }

  get isOpen(): boolean {
    if (this.options.mode() === 'inline') return true;
    return this.options.controlled() ?? this.internal;
  }

  /** Returns true when a transition was requested and reported. */
  request(next: boolean): boolean {
    if (this.options.mode() === 'inline' || next === this.isOpen) return false;
    if (this.options.controlled() === undefined) this.internal = next;
    this.options.onChange(next);
    return true;
  }
}