import { type ReactiveController } from 'lit';
import { canFocus, type ControllerHost } from './focus-utils.js';

export type TriggerBehavior = 'open' | 'toggle';
export type TriggerSource =
  | string
  | HTMLElement
  | Iterable<HTMLElement>
  | null
  | undefined;

export interface TriggerOptions {
  isOpen: () => boolean;
  open: (trigger: HTMLElement) => void;
  close: () => void;
  /** ID of the controlled dialog. aria-controls is removed when undefined. */
  controls: () => string | undefined;
  /** Defaults to 'open'. */
  behavior?: () => TriggerBehavior;
  /** Optional aria-keyshortcuts value, for example from ariaKeyShortcuts(). */
  keyShortcuts?: () => string | undefined;
}

const ATTRIBUTES = [
  'aria-haspopup',
  'aria-controls',
  'aria-expanded',
  'aria-keyshortcuts',
] as const;
const NATIVE = 'button, a[href], input, select, summary';
const DISABLED = ':disabled, [aria-disabled="true"]';

interface Binding {
  saved: Map<string, string | null>;
  detach: () => void;
}

/**
 * Wires click and keyboard activation plus ARIA state onto trigger elements.
 * Triggers need an accessible name supplied by the author. Because aria-controls
 * cannot cross shadow roots, the dialog ID must be in the trigger's root.
 */
export class TriggerController implements ReactiveController {
  private readonly bindings = new Map<HTMLElement, Binding>();
  private declared = new Set<HTMLElement>();
  private source: TriggerSource;
  private last?: HTMLElement;

  constructor(
    private readonly host: ControllerHost,
    private readonly options: TriggerOptions,
  ) {
    host.addController(this);
  }

  /** Declares triggers by selector, element or iterable. Replaces earlier declarations. */
  setTrigger(source: TriggerSource): void {
    this.source = source;
    let next: HTMLElement[] = [];
    if (typeof source === 'string')
      next = Array.from(
        this.host.ownerDocument.querySelectorAll<HTMLElement>(source),
      );
    else if (source instanceof HTMLElement) next = [source];
    else if (source) next = Array.from(source);
    const wanted = new Set(next);
    for (const element of this.declared)
      if (!wanted.has(element)) this.unregisterTrigger(element);
    this.declared = wanted;
    for (const element of wanted) this.registerTrigger(element);
  }

  /** Registers a trigger. Registering the same element again is a no-op. */
  registerTrigger(element: HTMLElement): void {
    if (this.bindings.has(element)) return;
    const saved = new Map<string, string | null>(
      ATTRIBUTES.map((name) => [name, element.getAttribute(name)]),
    );
    const onClick = (): void => this.activate(element);
    const onKey = (event: KeyboardEvent): void => {
      if (
        event.defaultPrevented ||
        event.isComposing ||
        element.matches(NATIVE) ||
        (event.key !== 'Enter' && event.key !== ' ')
      )
        return;
      event.preventDefault();
      if (!event.repeat) this.activate(element);
    };
    element.addEventListener('click', onClick);
    element.addEventListener('keydown', onKey);
    this.bindings.set(element, {
      saved,
      detach: () => {
        element.removeEventListener('click', onClick);
        element.removeEventListener('keydown', onKey);
      },
    });
    this.sync();
  }

  /** Removes listeners and restores the ARIA attributes the element had before registration. */
  unregisterTrigger(element: HTMLElement): void {
    const binding = this.bindings.get(element);
    if (!binding) return;
    binding.detach();
    for (const [name, value] of binding.saved) {
      if (value === null) element.removeAttribute(name);
      else element.setAttribute(name, value);
    }
    this.bindings.delete(element);
    this.declared.delete(element);
    if (this.last === element) this.last = undefined;
  }

  /** Updates ARIA state on every trigger. Runs automatically after each host update. */
  sync(): void {
    const controls = this.options.controls();
    const shortcuts = this.options.keyShortcuts?.();
    const expanded = String(this.options.isOpen());
    for (const element of this.bindings.keys()) {
      element.setAttribute('aria-haspopup', 'dialog');
      element.setAttribute('aria-expanded', expanded);
      if (controls) element.setAttribute('aria-controls', controls);
      else element.removeAttribute('aria-controls');
      if (shortcuts) element.setAttribute('aria-keyshortcuts', shortcuts);
    }
  }

  /** Focuses the trigger that last opened the palette. Returns false if it cannot be focused. */
  focusTrigger(): boolean {
    const element = this.last;
    if (!element?.isConnected || !canFocus(element)) return false;
    element.focus();
    return true;
  }

  hostConnected(): void {
    if (this.source !== undefined) this.setTrigger(this.source);
  }

  hostUpdated(): void {
    this.sync();
  }

  hostDisconnected(): void {
    for (const element of [...this.bindings.keys()])
      this.unregisterTrigger(element);
    this.declared = new Set();
  }

  private activate(element: HTMLElement): void {
    if (element.matches(DISABLED)) return;
    if (this.options.isOpen()) {
      if ((this.options.behavior?.() ?? 'open') === 'toggle')
        this.options.close();
      return;
    }
    this.last = element;
    this.options.open(element);
  }
}