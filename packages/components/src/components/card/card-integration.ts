/**
 * Helpers for framework integration (CARD-A10): form validation summaries,
 * server-side rendering and the typed event map.
 */

/** Anything with the constraint validation API (inputs, selects, textareas, form-associated custom elements). */
interface Validatable extends Element {
  validity?: { valid: boolean };
  validationMessage?: string;
  willValidate?: boolean;
}

function validatable(node: unknown): node is Validatable {
  if (typeof node !== 'object' || node === null) return false;
  const control = node as Validatable;
  return (
    typeof control.validity === 'object' &&
    control.validity !== null &&
    control.willValidate !== false
  );
}

/** Controls a `validation-for` value points at: ids of controls or forms in the card's own tree, separated by spaces. */
export function resolveValidationTargets(
  host: Element,
  ids: string,
): Element[] {
  const root = host.getRootNode() as Document | ShadowRoot;
  const found: Element[] = [];
  for (const id of ids.split(/\s+/)) {
    if (!id) continue;
    const element =
      typeof root.getElementById === 'function'
        ? root.getElementById(id)
        : host.ownerDocument.getElementById(id);
    if (element && !found.includes(element)) found.push(element);
  }
  return found;
}

/** The controls to check for a target: the controls of a form, or the target itself. */
export function controlsOf(target: Element): Validatable[] {
  const elements = (target as HTMLFormElement).elements;
  const list =
    target.localName === 'form' && elements ? [...elements] : [target];
  return list.filter(validatable);
}

export interface ValidationEntry {
  control: Element;
  message: string;
}

/** Invalid controls with their messages; empty messages fall back to `fallback`. */
export function invalidEntries(
  targets: Element[],
  fallback: string,
): ValidationEntry[] {
  const entries: ValidationEntry[] = [];
  for (const target of targets)
    for (const control of controlsOf(target))
      if (control.validity && !control.validity.valid)
        entries.push({
          control,
          message: (control.validationMessage ?? '').trim() || fallback,
        });
  return entries;
}

/** Messages without empty or repeated entries, in order. */
export function uniqueMessages(messages: readonly unknown[]): string[] {
  const seen = new Set<string>();
  for (const message of messages) {
    const text = typeof message === 'string' ? message.trim() : '';
    if (text) seen.add(text);
  }
  return [...seen];
}

/**
 * Keeps a card in step with the validity of the controls it is `validation-for`.
 * The native `invalid` event switches the summary on; `input` and `change`
 * refresh it while it is on, and `reset` clears it. Invalid controls get the
 * card in `aria-describedby` while the summary shows.
 */
export class CardValidation {
  private targets: Element[] = [];
  private listening: Array<[Element, string, EventListener, boolean]> = [];
  private described = new Map<Element, string | null>();
  private active = false;
  entries: ValidationEntry[] = [];

  constructor(
    private readonly host: HTMLElement,
    private readonly describedBy: () => string,
    private readonly fallback: () => string,
    private readonly changed: () => void,
  ) {}

  /** Resolves the targets again and starts listening to them. */
  bind(ids: string): void {
    this.unbind();
    this.targets = resolveValidationTargets(this.host, ids);
    for (const target of this.targets) {
      this.listen(target, 'invalid', this.onInvalid, true);
      this.listen(target, 'input', this.onEdit, false);
      this.listen(target, 'change', this.onEdit, false);
      this.listen(target, 'reset', this.onReset, false);
    }
    if (this.targets.length === 0) this.clear();
  }

  /** Stops listening and removes the descriptions it added. */
  unbind(): void {
    for (const [target, type, listener, capture] of this.listening)
      target.removeEventListener(type, listener, capture);
    this.listening = [];
    this.targets = [];
    this.undescribe(new Set());
  }

  /** Reads the validity again; the summary only shows once a control reported `invalid`. */
  refresh(): void {
    this.entries = this.active
      ? invalidEntries(this.targets, this.fallback())
      : [];
    if (this.entries.length === 0) this.active = false;
    this.describe();
    this.changed();
  }

  /** Shows the current validity regardless of earlier events. */
  show(): void {
    this.active = true;
    this.refresh();
  }

  private clear(): void {
    this.active = false;
    this.refresh();
  }

  private listen(
    target: Element,
    type: string,
    listener: EventListener,
    capture: boolean,
  ): void {
    target.addEventListener(type, listener, capture);
    this.listening.push([target, type, listener, capture]);
  }

  private pending = false;
  private readonly onInvalid = (): void => {
    this.active = true;
    // One form check fires `invalid` once per control: read them together.
    if (this.pending) return;
    this.pending = true;
    queueMicrotask(() => {
      this.pending = false;
      this.refresh();
    });
  };
  private readonly onEdit = (): void => {
    if (this.active) this.refresh();
  };
  private readonly onReset = (): void => this.clear();

  private describe(): void {
    const id = this.describedBy();
    const current = new Set(this.entries.map((entry) => entry.control));
    this.undescribe(current);
    for (const control of current) {
      if (!this.described.has(control))
        this.described.set(control, control.getAttribute('aria-describedby'));
      const tokens = (control.getAttribute('aria-describedby') ?? '')
        .split(/\s+/)
        .filter(Boolean);
      if (!tokens.includes(id))
        control.setAttribute('aria-describedby', [...tokens, id].join(' '));
    }
  }

  /** Restores the description of every control that is no longer in `keep`. */
  private undescribe(keep: Set<Element>): void {
    const id = this.describedBy();
    for (const [control, before] of [...this.described]) {
      if (keep.has(control)) continue;
      const tokens = (control.getAttribute('aria-describedby') ?? '')
        .split(/\s+/)
        .filter((token) => token && token !== id);
      if (tokens.length > 0)
        control.setAttribute('aria-describedby', tokens.join(' '));
      else if (before === null || before === '' || before === id)
        control.removeAttribute('aria-describedby');
      else control.setAttribute('aria-describedby', before);
      this.described.delete(control);
    }
  }
}

// Server-side rendering

/** Layout shift (CLS) budget while a server-rendered card hydrates. */
export const SSR_LAYOUT_SHIFT_BUDGET = 0.1;

export interface CardServerOptions {
  heading?: string;
  subtitle?: string;
  body?: string;
  footer?: string;
  /** Heading level of the fallback title (1 to 6, default 3). */
  headingLevel?: number;
  collapsible?: boolean;
  /** State of the body in the server markup; also written to `ssr-expanded`. */
  expanded?: boolean;
  /** Extra attributes, for example `{ id: 'a', variant: 'outlined' }`. Values are escaped. */
  attributes?: Record<string, string | number | boolean | undefined>;
}

const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** Escapes text for HTML content and attribute values. */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ESCAPES[char] ?? char);
}

/**
 * Markup a server can print for a card. The text sits in light DOM, so it is
 * readable, indexable and accessible before the element upgrades; the
 * `ssr-expanded` attribute keeps the first client render in step with it.
 * Every value is escaped.
 */
export function cardServerMarkup(options: CardServerOptions = {}): string {
  const requested = options.headingLevel;
  const level = Math.min(
    6,
    Math.max(
      1,
      typeof requested === 'number' && Number.isFinite(requested)
        ? Math.round(requested)
        : 3,
    ),
  );
  const attributes: string[] = [];
  const add = (name: string, value: string | number | boolean | undefined) => {
    if (value === undefined || value === false) return;
    if (!/^[a-z][\w:.-]*$/i.test(name) || /^on/i.test(name)) return;
    attributes.push(
      value === true ? name : `${name}="${escapeHtml(String(value))}"`,
    );
  };
  for (const [name, value] of Object.entries(options.attributes ?? {}))
    add(name, value);
  add('heading', options.heading);
  add('subtitle', options.subtitle);
  add('collapsible', options.collapsible);
  if (options.collapsible)
    add('ssr-expanded', options.expanded === true ? 'true' : 'false');
  const open = !options.collapsible || options.expanded === true;
  const parts: string[] = [];
  if (options.heading)
    parts.push(
      `<h${level} slot="header">${escapeHtml(options.heading)}</h${level}>`,
    );
  if (options.body && open)
    parts.push(`<div slot="body">${escapeHtml(options.body)}</div>`);
  if (options.footer)
    parts.push(`<div slot="footer">${escapeHtml(options.footer)}</div>`);
  return `<war-card ${attributes.join(' ')}>${parts.join('')}</war-card>`;
}
