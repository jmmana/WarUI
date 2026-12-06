import { css, html, nothing, type CSSResult, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { safeHref } from './card-interaction.js';

/** One entry of the menu of a split button. */
export interface CardActionItem {
  id: string;
  label: string;
  disabled?: boolean;
}

/** A declarative card action (CARD-A05). */
export interface CardAction {
  id: string;
  /** Accessible name; always required, also for icon-only actions. */
  label: string;
  icon?: string;
  iconOnly?: boolean;
  tooltip?: string;
  actionType?: 'button' | 'link' | 'toggle' | 'switch';
  href?: string;
  target?: '_self' | '_blank';
  destructive?: boolean;
  confirm?: boolean;
  confirmMessage?: string;
  pressed?: boolean;
  shortcut?: string;
  items?: CardActionItem[];
  successMessage?: string;
  errorMessage?: string;
}

/** Outcome shown inside the card after an action. */
export interface CardActionResult {
  status: 'success' | 'error';
  message: string;
  /** Milliseconds until the card reverts; 0 or missing keeps the result. */
  duration?: number;
  /** Keeps the actions disabled while the result is shown. */
  locked?: boolean;
}

export type CardActionSource = 'pointer' | 'keyboard' | 'shortcut' | 'menu';

type Emit = <T>(
  name: string,
  detail: T,
  options?: { cancelable?: boolean },
) => boolean;

/** What the actions need from the card. */
export interface CardActionsHost extends HTMLElement {
  primaryAction: CardAction | undefined;
  secondaryActions: CardAction[];
  maxVisibleActions: number;
  confirmDestructive: boolean;
  confirmTimeout: number;
  actionLoading: string[];
  actionDisabled: string[];
  actionShortcut: Record<string, string>;
  shortcutHints: boolean;
  busy: boolean;
  actionsDisabled: boolean;
  disabled: boolean;
  fullWidthAction: boolean;
  actionResult: CardActionResult | undefined;
  requestUpdate(): void;
  readonly updateComplete: Promise<boolean>;
}

export interface CardActionsDeps {
  emit: Emit;
  message: (key: string, values?: Record<string, string | number>) => string;
  navigate: (url: string, newTab: boolean) => void;
  /** The card lays out right-to-left. */
  rtl: () => boolean;
  /** The primary action is rendered after the secondary ones. */
  primaryLast: () => boolean;
  announce: (text: string) => void;
  name: () => string;
  /** The card itself is loading or pending. */
  blocked: () => boolean;
  uid: () => string;
}

interface Shortcut {
  key: string;
  ctrl: boolean;
  alt: boolean;
  shift: boolean;
  meta: boolean;
  mod: boolean;
  label: string;
  aria: string;
}

const KINDS = ['button', 'link', 'toggle', 'switch'] as const;
// Browser and screen reader owned combinations are never bound.
const RESERVED = new Set('tnwqrlhjdfpo'.split(''));
const RESERVED_FUNCTION = new Set(['f1', 'f3', 'f5', 'f6', 'f11', 'f12']);

/** Parses `E`, `Alt+E`, `Mod+S` or `Shift+F2`; returns undefined for invalid or reserved shortcuts. */
export function parseShortcut(value: unknown): Shortcut | undefined {
  if (typeof value !== 'string') return undefined;
  const parts = value
    .split('+')
    .map((part) => part.trim())
    .filter(Boolean);
  const key = parts.pop()?.toLowerCase();
  if (
    !key ||
    (!(key.length === 1 && key !== ' ') && !/^f([1-9]|1[0-2])$/.test(key))
  )
    return undefined;
  const out: Shortcut = {
    key,
    ctrl: false,
    alt: false,
    shift: false,
    meta: false,
    mod: false,
    label: '',
    aria: '',
  };
  for (const part of parts) {
    switch (part.toLowerCase()) {
      case 'ctrl':
      case 'control':
        out.ctrl = true;
        break;
      case 'alt':
      case 'option':
        out.alt = true;
        break;
      case 'shift':
        out.shift = true;
        break;
      case 'meta':
      case 'cmd':
      case 'command':
        out.meta = true;
        break;
      case 'mod':
        out.mod = true;
        break;
      default:
        return undefined;
    }
  }
  const command = out.ctrl || out.meta || out.mod;
  if (command && !out.alt && (RESERVED.has(key) || RESERVED_FUNCTION.has(key)))
    return undefined;
  if (RESERVED_FUNCTION.has(key) && !command && !out.alt && !out.shift)
    return undefined;
  const names = [
    out.mod || out.ctrl ? 'Ctrl' : '',
    out.meta ? 'Meta' : '',
    out.alt ? 'Alt' : '',
    out.shift ? 'Shift' : '',
  ].filter(Boolean);
  const shown = key.length === 1 ? key.toUpperCase() : key.toUpperCase();
  out.label = [...names, shown].join('+');
  out.aria = [...names.map((n) => (n === 'Ctrl' ? 'Control' : n)), shown].join(
    '+',
  );
  return out;
}

function editable(node: unknown): boolean {
  if (!(node instanceof HTMLElement)) return false;
  return (
    node.isContentEditable ||
    node.getAttribute('contenteditable') === '' ||
    node.getAttribute('contenteditable') === 'true' ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(node.tagName)
  );
}

function matches(event: KeyboardEvent, shortcut: Shortcut): boolean {
  if (event.key.toLowerCase() !== shortcut.key) return false;
  const letter = /^[a-z]$/.test(shortcut.key) || shortcut.key.length > 1;
  const command = shortcut.mod
    ? event.ctrlKey || event.metaKey
    : event.ctrlKey === shortcut.ctrl && event.metaKey === shortcut.meta;
  if (shortcut.mod && (shortcut.ctrl || shortcut.meta)) return false;
  return (
    command &&
    event.altKey === shortcut.alt &&
    (!letter || event.shiftKey === shortcut.shift)
  );
}

const kindOf = (action: CardAction): (typeof KINDS)[number] =>
  (KINDS as readonly string[]).includes(action.actionType ?? '')
    ? (action.actionType as (typeof KINDS)[number])
    : action.href !== undefined && action.actionType === undefined
      ? 'link'
      : 'button';

interface MenuEntry {
  action: CardAction;
  parent?: CardAction;
}

/** Declarative action buttons of a card: states, confirmation, overflow, split menus, shortcuts and results. */
export class CardActions {
  private confirming?: MenuEntry & { source: CardActionSource };
  private popup?: {
    owner: string;
    left: number;
    bottom: number;
    trigger: HTMLElement;
  };
  private readonly running = new Map<string, number>();
  private readonly toggled = new Map<string, boolean>();
  private confirmTimer?: ReturnType<typeof setTimeout>;
  private resultTimer?: ReturnType<typeof setTimeout>;
  private outside?: (event: Event) => void;
  private lastStatus = 'none';

  constructor(
    private readonly host: CardActionsHost,
    private readonly deps: CardActionsDeps,
  ) {}

  // ---- model ----

  /** Valid actions, primary first, without duplicate ids. */
  list(): CardAction[] {
    const seen = new Set<string>();
    const out: CardAction[] = [];
    const add = (value: unknown): void => {
      if (!value || typeof value !== 'object') return;
      const action = value as CardAction;
      const id = typeof action.id === 'string' ? action.id : '';
      if (!id || seen.has(id)) return;
      seen.add(id);
      out.push(action);
    };
    add(this.host.primaryAction);
    if (Array.isArray(this.host.secondaryActions))
      this.host.secondaryActions.forEach(add);
    return out;
  }

  private partition(): { shown: CardAction[]; hidden: CardAction[] } {
    const all = this.list();
    const max = Math.floor(Number(this.host.maxVisibleActions));
    if (!(max >= 1) || all.length <= max) return { shown: all, hidden: [] };
    return { shown: all.slice(0, max), hidden: all.slice(max) };
  }

  /** Moves the primary action behind the secondary ones when the action order asks for it (DOM order = visual = keyboard order). */
  private ordered(shown: CardAction[]): CardAction[] {
    const [first, ...rest] = shown;
    return this.deps.primaryLast() && first && first === this.host.primaryAction
      ? [...rest, first]
      : shown;
  }

  private result(): CardActionResult | undefined {
    const value = this.host.actionResult;
    return value &&
      (value.status === 'success' || value.status === 'error') &&
      typeof value.message === 'string' &&
      value.message
      ? value
      : undefined;
  }

  private pressedOf(action: CardAction): boolean {
    return this.toggled.get(action.id) ?? !!action.pressed;
  }
  private loading(id: string): boolean {
    return this.host.actionLoading.includes(id) || this.running.has(id);
  }
  /** `disabled` cannot be used, `busy` keeps focus but ignores activation. */
  private state(id: string): 'disabled' | 'busy' | '' {
    if (
      this.host.disabled ||
      this.host.actionsDisabled ||
      this.host.actionDisabled.includes(id) ||
      this.result()?.locked
    )
      return 'disabled';
    if (this.host.busy || this.loading(id) || this.deps.blocked())
      return 'busy';
    return '';
  }
  private shortcutOf(action: CardAction): Shortcut | undefined {
    return parseShortcut(
      this.host.actionShortcut[action.id] ?? action.shortcut,
    );
  }
  private needsConfirm(action: CardAction): boolean {
    return (
      !!action.destructive && (action.confirm ?? this.host.confirmDestructive)
    );
  }
  private items(action: CardAction): CardActionItem[] {
    return Array.isArray(action.items)
      ? action.items.filter(
          (item) => item && typeof item.id === 'string' && item.id,
        )
      : [];
  }

  // ---- activation ----

  /** Runs an action or a split item; `parent` is the split action of an item. */
  activate(
    action: CardAction,
    parent: CardAction | undefined,
    source: CardActionSource,
    confirmed = false,
  ): void {
    const owner = parent ?? action;
    if (this.state(owner.id) || (parent && (action as CardActionItem).disabled))
      return;
    const type = kindOf(action);
    if (type === 'toggle' || type === 'switch') {
      const pressed = !this.pressedOf(action);
      if (
        !this.deps.emit(
          'action-toggle',
          { id: action.id, pressed },
          { cancelable: true },
        )
      )
        return;
      this.toggled.set(action.id, pressed);
      this.host.requestUpdate();
      return;
    }
    if (!confirmed && this.needsConfirm(action)) {
      this.openConfirm(action, parent, source);
      return;
    }
    if (!this.fire(action, parent, source)) return;
    const url = type === 'link' ? safeHref(action.href ?? '') : '';
    if (url) this.deps.navigate(url, action.target === '_blank');
  }

  private fire(
    action: CardAction,
    parent: CardAction | undefined,
    source: CardActionSource,
  ): boolean {
    const owner = parent ?? action;
    const until = (task: Promise<unknown>): void => this.track(owner, task);
    return this.deps.emit(
      'action',
      { id: action.id, parent: parent?.id ?? '', source, until },
      { cancelable: true },
    );
  }

  /** Keeps `owner` loading until `task` settles, then shows its success or error message. */
  private track(owner: CardAction, task: Promise<unknown>): void {
    this.running.set(owner.id, (this.running.get(owner.id) ?? 0) + 1);
    this.host.requestUpdate();
    void Promise.resolve(task)
      .then(
        () => 'success' as const,
        () => 'error' as const,
      )
      .then((status) => {
        const left = (this.running.get(owner.id) ?? 1) - 1;
        if (left > 0) this.running.set(owner.id, left);
        else this.running.delete(owner.id);
        if (!this.host.isConnected) return;
        const message =
          status === 'success' ? owner.successMessage : owner.errorMessage;
        if (message)
          this.host.actionResult = {
            status,
            message,
            duration: status === 'success' ? 3000 : 0,
          };
        this.host.requestUpdate();
      });
  }

  // ---- links ----

  private onLink(event: MouseEvent, action: CardAction): void {
    const url = safeHref(action.href ?? '');
    if (!url || this.state(action.id)) {
      event.preventDefault();
      return;
    }
    if (this.needsConfirm(action)) {
      event.preventDefault();
      this.openConfirm(action, undefined, 'pointer');
      return;
    }
    // Let the browser navigate (new tab, modifier keys) unless a listener cancels.
    if (!this.fire(action, undefined, 'pointer')) event.preventDefault();
  }

  // ---- confirmation ----

  private openConfirm(
    action: CardAction,
    parent: CardAction | undefined,
    source: CardActionSource,
  ): void {
    this.closePopup(false);
    if (this.confirming) this.closeConfirm('replace');
    this.confirming = { action, parent, source };
    this.deps.emit('action-confirm-change', { id: action.id, open: true });
    const delay = Math.floor(Number(this.host.confirmTimeout));
    if (delay > 0)
      this.confirmTimer = setTimeout(() => this.closeConfirm('cancel'), delay);
    this.host.requestUpdate();
    void this.host.updateComplete.then(() =>
      this.part<HTMLElement>('[part~="confirm-cancel"]')?.focus(),
    );
  }

  private closeConfirm(how: 'accept' | 'cancel' | 'replace'): void {
    const current = this.confirming;
    if (!current) return;
    clearTimeout(this.confirmTimer);
    this.confirmTimer = undefined;
    const inside =
      this.host.shadowRoot?.activeElement?.closest('[part~="confirm"]');
    this.confirming = undefined;
    this.deps.emit('action-confirm-change', {
      id: current.action.id,
      open: false,
    });
    this.host.requestUpdate();
    if (how !== 'replace' && inside)
      void this.host.updateComplete.then(() =>
        this.trigger(current.action.id)?.focus(),
      );
    if (how === 'accept')
      this.activate(current.action, current.parent, current.source, true);
  }

  private onConfirmKey(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.closeConfirm('cancel');
      return;
    }
    if (event.key !== 'Tab') return;
    const buttons = [
      ...(this.host.shadowRoot?.querySelectorAll<HTMLElement>(
        '[part~="confirm"] button',
      ) ?? []),
    ];
    const first = buttons[0];
    const last = buttons[buttons.length - 1];
    const active = this.host.shadowRoot?.activeElement;
    if (event.shiftKey && active === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first?.focus();
    }
  }

  // ---- overflow and split menus ----

  private part<T extends Element>(selector: string): T | null {
    return this.host.shadowRoot?.querySelector<T>(selector) ?? null;
  }
  private trigger(id: string): HTMLElement | null {
    const own = [
      ...(this.host.shadowRoot?.querySelectorAll<HTMLElement>(
        '[data-action]',
      ) ?? []),
    ].find((node) => node.getAttribute('data-action') === id);
    return own ?? this.part<HTMLElement>('[part~="action-more"]');
  }

  private openPopup(owner: string, button: HTMLElement): void {
    this.closePopup(false);
    const host = this.host.getBoundingClientRect();
    const rect = button.getBoundingClientRect();
    this.popup = {
      owner,
      left: Math.max(
        0,
        this.deps.rtl() ? host.right - rect.right : rect.left - host.left,
      ),
      bottom: Math.max(0, host.bottom - rect.top),
      trigger: button,
    };
    this.outside = (event: Event): void => {
      if (!event.composedPath().includes(this.host)) this.closePopup(false);
    };
    this.host.ownerDocument.addEventListener('pointerdown', this.outside, true);
    this.deps.emit('action-menu-change', { open: true, owner });
    this.host.requestUpdate();
    void this.host.updateComplete.then(() => this.menuButtons()[0]?.focus());
  }

  closePopup(restoreFocus: boolean): void {
    const popup = this.popup;
    if (!popup) return;
    this.popup = undefined;
    if (this.outside)
      this.host.ownerDocument.removeEventListener(
        'pointerdown',
        this.outside,
        true,
      );
    this.outside = undefined;
    this.deps.emit('action-menu-change', { open: false, owner: popup.owner });
    this.host.requestUpdate();
    if (restoreFocus) popup.trigger.focus();
  }

  private menuModel(): MenuEntry[] {
    const popup = this.popup;
    if (!popup) return [];
    if (popup.owner === '')
      return this.partition().hidden.map((action) => ({ action }));
    const parent = this.list().find((action) => action.id === popup.owner);
    return parent
      ? this.items(parent).map((item) => ({
          action: item,
          parent,
        }))
      : [];
  }

  private menuButtons(): HTMLElement[] {
    return [
      ...(this.host.shadowRoot?.querySelectorAll<HTMLElement>(
        '[part~="action-menu-item"]:not(:disabled)',
      ) ?? []),
    ];
  }

  private onMenuKey(event: KeyboardEvent): void {
    const items = this.menuButtons();
    const index = items.indexOf(
      this.host.shadowRoot?.activeElement as HTMLElement,
    );
    let next: HTMLElement | undefined;
    switch (event.key) {
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        this.closePopup(true);
        return;
      case 'Tab':
        this.closePopup(false);
        return;
      case 'ArrowDown':
        next = items[(index + 1) % items.length];
        break;
      case 'ArrowUp':
        next = items[(index - 1 + items.length) % items.length];
        break;
      case 'Home':
        next = items[0];
        break;
      case 'End':
        next = items[items.length - 1];
        break;
      default:
        return;
    }
    event.preventDefault();
    next?.focus();
  }

  private onMenuClick(event: MouseEvent): void {
    const target = event
      .composedPath()
      .find(
        (node) =>
          node instanceof HTMLElement && node.hasAttribute('data-index'),
      ) as HTMLElement | undefined;
    const entry =
      target && this.menuModel()[Number(target.getAttribute('data-index'))];
    if (!entry || (target as HTMLButtonElement).disabled) return;
    const trigger = this.popup?.trigger;
    this.closePopup(false);
    this.activate(entry.action, entry.parent, 'menu');
    if (!this.confirming)
      void this.host.updateComplete.then(() => trigger?.focus());
  }

  // ---- keyboard shortcuts ----

  /** Runs the action bound to the pressed key; the card only receives keys while it contains focus. */
  onShortcut(event: KeyboardEvent): void {
    if (
      event.defaultPrevented ||
      event.isComposing ||
      event.repeat ||
      this.host.disabled
    )
      return;
    const origin = event.composedPath()[0];
    const modified = event.ctrlKey || event.metaKey || event.altKey;
    if (!modified && editable(origin)) return;
    for (const action of this.list()) {
      const shortcut = this.shortcutOf(action);
      if (!shortcut || !matches(event, shortcut)) continue;
      event.preventDefault();
      this.activate(action, undefined, 'shortcut');
      return;
    }
  }

  // ---- result ----

  /** Keeps the revert timer and the change event in step with `actionResult`. */
  syncResult(): void {
    const current = this.result();
    const status = current?.status ?? 'none';
    clearTimeout(this.resultTimer);
    this.resultTimer = undefined;
    if (status !== this.lastStatus) {
      this.lastStatus = status;
      this.deps.emit('action-result-change', { status });
      if (current) this.deps.announce(current.message);
    }
    const duration = Math.floor(Number(current?.duration));
    if (current && duration > 0)
      this.resultTimer = setTimeout(() => {
        this.host.actionResult = undefined;
      }, duration);
  }

  /** Forgets toggle overrides when the application replaces the actions. */
  resetToggles(): void {
    this.toggled.clear();
  }

  dispose(): void {
    clearTimeout(this.confirmTimer);
    clearTimeout(this.resultTimer);
    this.confirmTimer = this.resultTimer = undefined;
    this.confirming = undefined;
    if (this.outside)
      this.host.ownerDocument.removeEventListener(
        'pointerdown',
        this.outside,
        true,
      );
    this.outside = undefined;
    this.popup = undefined;
  }

  // ---- rendering ----

  /** Group, confirmation prompt and result of the actions region. */
  renderRegion(): TemplateResult {
    const { shown, hidden } = this.partition();
    const full =
      this.host.fullWidthAction && shown.length === 1 && hidden.length === 0;
    const result = this.result();
    return html`<div
        part="action-group"
        class="action-group"
        role="group"
        aria-label=${this.deps.message('cardActionsGroup', { title: this.deps.name() })}
        aria-busy=${ifDefined(this.host.busy ? 'true' : undefined)}
        ?data-busy=${this.host.busy}
        ?data-full=${full}
        data-war-control
      >
        ${this.ordered(shown).map((action) => this.renderAction(action))}${
          hidden.length ? this.renderMore(hidden.length) : nothing
        }
      </div>
      ${this.renderConfirm()}
      ${
        result
          ? html`<div
              part="result"
              class="result"
              data-status=${result.status}
              data-war-control
            >
              <span aria-hidden="true"
                >${result.status === 'success' ? '✓' : '✗'}</span
              >
              ${result.message}
            </div>`
          : nothing
      }`;
  }

  private renderAction(action: CardAction): TemplateResult {
    const type = kindOf(action);
    const primary = action === this.host.primaryAction;
    const state = this.state(action.id);
    const loading = this.loading(action.id);
    const iconOnly = !!action.iconOnly && !!action.icon;
    const label = action.label || action.tooltip || action.id;
    const shortcut = this.shortcutOf(action);
    const tipId = `${this.deps.uid()}-tip-${action.id}`;
    const tooltip = action.tooltip?.trim() ?? '';
    const parts = [
      'action',
      primary ? 'action-primary' : 'action-secondary',
      `action-${type}`,
      iconOnly ? 'action-icon-only' : '',
    ]
      .filter(Boolean)
      .join(' ');
    const common = {
      describedBy: tooltip && tooltip !== label ? tipId : undefined,
    };
    const inner = html`${
      loading
        ? html`<span
            part="action-spinner"
            class="spinner"
            aria-hidden="true"
          ></span>`
        : action.icon
          ? html`<span part="action-icon" aria-hidden="true"
              >${action.icon}</span
            >`
          : nothing
    }${
      type === 'switch'
        ? html`<span class="track" aria-hidden="true"></span>`
        : nothing
    }${iconOnly ? nothing : html`<span part="action-label">${label}</span>`}${
      shortcut && this.host.shortcutHints
        ? html`<kbd part="action-shortcut" aria-hidden="true"
            >${shortcut.label}</kbd
          >`
        : nothing
    }`;
    let control: TemplateResult;
    if (type === 'link') {
      const url = safeHref(action.href ?? '');
      const live = !!url && state === '';
      const blank = action.target === '_blank';
      control = html`<a
        part=${parts}
        data-action=${action.id}
        ?data-destructive=${action.destructive}
        ?data-loading=${loading}
        href=${ifDefined(live ? url : undefined)}
        target=${ifDefined(live && blank ? '_blank' : undefined)}
        rel=${ifDefined(live && blank ? 'noopener noreferrer' : undefined)}
        role=${ifDefined(live ? undefined : 'link')}
        tabindex=${ifDefined(!live && state !== 'disabled' && url ? '0' : undefined)}
        aria-disabled=${ifDefined(live ? undefined : 'true')}
        aria-busy=${ifDefined(loading ? 'true' : undefined)}
        aria-label=${ifDefined(iconOnly ? label : undefined)}
        aria-describedby=${ifDefined(common.describedBy)}
        aria-keyshortcuts=${ifDefined(shortcut?.aria)}
        @click=${(event: MouseEvent) => this.onLink(event, action)}
        >${inner}${
          blank
            ? html`<span class="sr-only">
                ${this.deps.message('cardOpensNewTab')}</span
              >`
            : nothing
        }</a
      >`;
    } else {
      control = html`<button
        type="button"
        part=${parts}
        data-action=${action.id}
        ?data-destructive=${action.destructive}
        ?data-loading=${loading}
        ?disabled=${state === 'disabled'}
        role=${ifDefined(type === 'switch' ? 'switch' : undefined)}
        aria-pressed=${ifDefined(type === 'toggle' ? String(this.pressedOf(action)) : undefined)}
        aria-checked=${ifDefined(type === 'switch' ? String(this.pressedOf(action)) : undefined)}
        aria-disabled=${ifDefined(state === 'busy' ? 'true' : undefined)}
        aria-busy=${ifDefined(loading ? 'true' : undefined)}
        aria-label=${ifDefined(iconOnly ? label : undefined)}
        aria-describedby=${ifDefined(common.describedBy)}
        aria-keyshortcuts=${ifDefined(shortcut?.aria)}
        @click=${() => this.activate(action, undefined, 'pointer')}
      >
        ${inner}
      </button>`;
    }
    if (type === 'button' && this.items(action).length)
      control = this.renderSplit(action, control, state);
    return tooltip
      ? html`<span class="tip" part="action-wrap"
          >${control}<span part="tooltip" id=${tipId} role="tooltip"
            >${tooltip}</span
          ></span
        >`
      : control;
  }

  private renderSplit(
    action: CardAction,
    main: TemplateResult,
    state: 'disabled' | 'busy' | '',
  ): TemplateResult {
    const open = this.popup?.owner === action.id;
    const toggle = (button: HTMLElement): void => {
      if (open) this.closePopup(false);
      else this.openPopup(action.id, button);
    };
    return html`<span class="split" part="action-split">
      ${main}<button
        type="button"
        part="action action-split-toggle ${action === this.host.primaryAction ? 'action-primary' : 'action-secondary'}"
        data-action=${`${action.id}:menu`}
        ?data-destructive=${action.destructive}
        ?disabled=${state === 'disabled'}
        aria-disabled=${ifDefined(state === 'busy' ? 'true' : undefined)}
        aria-haspopup="menu"
        aria-expanded=${open ? 'true' : 'false'}
        aria-controls=${ifDefined(open ? `${this.deps.uid()}-menu` : undefined)}
        aria-label=${this.deps.message('cardMoreOptions', { label: action.label })}
        @click=${(event: MouseEvent) => {
          if (!state) toggle(event.currentTarget as HTMLElement);
        }}
        @keydown=${(event: KeyboardEvent) => {
          if (event.key === 'ArrowDown' && !state && !open) {
            event.preventDefault();
            toggle(event.currentTarget as HTMLElement);
          }
        }}
      >
        <span aria-hidden="true">▾</span>
      </button>
    </span>`;
  }

  private renderMore(count: number): TemplateResult {
    const open = this.popup?.owner === '';
    const off = this.host.disabled || this.host.actionsDisabled;
    return html`<button
      type="button"
      part="action action-secondary action-more action-icon-only"
      ?disabled=${off}
      aria-disabled=${ifDefined(!off && (this.host.busy || this.deps.blocked()) ? 'true' : undefined)}
      aria-haspopup="menu"
      aria-expanded=${open ? 'true' : 'false'}
      aria-controls=${ifDefined(open ? `${this.deps.uid()}-menu` : undefined)}
      aria-label=${this.deps.message('cardMoreActions', { count })}
      @click=${(event: MouseEvent) => {
        if (this.host.busy || this.deps.blocked()) return;
        if (open) this.closePopup(false);
        else this.openPopup('', event.currentTarget as HTMLElement);
      }}
      @keydown=${(event: KeyboardEvent) => {
        if (event.key === 'ArrowDown' && !open && !this.host.busy) {
          event.preventDefault();
          this.openPopup('', event.currentTarget as HTMLElement);
        }
      }}
    >
      <span aria-hidden="true">⋯</span>
    </button>`;
  }

  private renderConfirm(): TemplateResult | typeof nothing {
    const current = this.confirming;
    if (!current) return nothing;
    const message =
      current.action.confirmMessage ??
      this.deps.message('cardConfirmMessage', { label: current.action.label });
    const id = `${this.deps.uid()}-confirm`;
    return html`<div
      part="confirm"
      class="confirm"
      role="alertdialog"
      aria-labelledby=${id}
      data-war-control
      @keydown=${(event: KeyboardEvent) => this.onConfirmKey(event)}
    >
      <span id=${id}>${message}</span>
      <button
        type="button"
        part="action action-secondary confirm-cancel"
        @click=${() => this.closeConfirm('cancel')}
      >
        ${this.deps.message('cardCancel')}
      </button>
      <button
        type="button"
        part="action action-primary confirm-accept"
        data-destructive
        @click=${() => this.closeConfirm('accept')}
      >
        ${current.action.label}
      </button>
    </div>`;
  }

  /** The floating menu of the overflow control or of a split button. */
  renderPopup(): TemplateResult | typeof nothing {
    const popup = this.popup;
    if (!popup) return nothing;
    const entries = this.menuModel();
    const owner = this.list().find((action) => action.id === popup.owner);
    return html`<div
      part="action-menu"
      id=${`${this.deps.uid()}-menu`}
      role="menu"
      data-war-control
      aria-label=${
        owner
          ? owner.label
          : this.deps.message('cardMoreActions', { count: entries.length })
      }
      style=${`inset-inline-start:${popup.left}px;inset-block-end:${popup.bottom}px`}
      @keydown=${(event: KeyboardEvent) => this.onMenuKey(event)}
      @click=${(event: MouseEvent) => this.onMenuClick(event)}
    >
      ${entries.map(({ action, parent }, index) => {
        const type = kindOf(action);
        const toggle = type === 'toggle' || type === 'switch';
        const state = this.state((parent ?? action).id);
        return html`<button
          type="button"
          part="action-menu-item"
          role=${toggle ? 'menuitemcheckbox' : 'menuitem'}
          data-index=${index}
          ?disabled=${state === 'disabled' || (!!parent && !!(action as CardActionItem).disabled)}
          aria-disabled=${ifDefined(state === 'busy' ? 'true' : undefined)}
          aria-checked=${ifDefined(toggle ? String(this.pressedOf(action)) : undefined)}
        >
          ${action.label}
        </button>`;
      })}
    </div>`;
  }
}

/** Styles of the declarative actions. */
export const actionStyles: CSSResult = css`
  .action-group {
    display: flex;
    flex: 1 1 auto;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-card-gap, var(--_d-gap, var(--war-space-sm)));
    justify-content: var(--_ja-actions, flex-end);
    min-width: 0;
  }
  .slotted {
    display: contents;
  }
  [part~='action'] {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--war-space-xs);
    box-sizing: border-box;
    min-height: var(--war-card-action-min-size, 2.25rem);
    padding: var(--war-space-xs) var(--war-space-md);
    font: inherit;
    line-height: 1.2;
    color: var(--war-color-on-surface);
    background: transparent;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    cursor: pointer;
    text-decoration: none;
  }
  [part~='action-icon-only'] {
    min-width: var(--war-card-action-min-size, 2.75rem);
    min-height: var(--war-card-action-min-size, 2.75rem);
    padding: var(--war-space-xs);
  }
  [part~='action-primary'] {
    color: var(--war-color-on-primary);
    background: var(--war-color-primary);
    border-color: var(--war-color-primary);
    font-weight: var(--war-font-weight-semibold, 600);
  }
  [part~='action-secondary'] {
    background: transparent;
  }
  [part~='action-link'] {
    color: var(--war-color-primary);
    background: transparent;
    border-color: transparent;
    text-decoration: underline;
    font-weight: normal;
  }
  [part~='action-toggle'][aria-pressed='true'],
  [part~='action'][role='switch'][aria-checked='true'] {
    background: color-mix(in oklab, var(--war-color-primary) 18%, transparent);
    border-color: var(--war-color-primary);
  }
  [part~='action'][data-destructive] {
    border-color: var(--war-color-danger);
    color: var(--war-color-danger);
  }
  [part~='action-primary'][data-destructive] {
    background: var(--war-color-danger);
    color: var(--war-color-on-danger);
  }
  [part~='action']:focus-visible,
  [part~='action-menu-item']:focus-visible {
    outline: var(--war-card-focus-ring-width, 2px) solid
      var(--war-card-focus-ring-color, var(--war-color-primary));
    outline-offset: 2px;
  }
  [part~='action']:disabled,
  [part~='action'][aria-disabled='true'] {
    opacity: 0.5;
    cursor: not-allowed;
    text-decoration-style: dotted;
  }
  [part~='action'][data-loading] {
    cursor: progress;
  }
  .action-group[data-busy] {
    cursor: progress;
  }
  .action-group[data-busy] [part~='action'] {
    opacity: 0.6;
  }
  .action-group[data-full] [part~='action'] {
    flex: 1 1 100%;
  }
  .action-group[data-full] > .tip,
  .action-group[data-full] > .split {
    flex: 1 1 100%;
  }
  .split {
    display: inline-flex;
  }
  .split > [part~='action']:first-child {
    border-start-end-radius: 0;
    border-end-end-radius: 0;
  }
  .split > [part~='action-split-toggle'] {
    min-width: 2.25rem;
    padding-inline: var(--war-space-xs);
    border-start-start-radius: 0;
    border-end-start-radius: 0;
    border-inline-start-width: 0;
  }
  .tip {
    position: relative;
    display: inline-flex;
  }
  [part~='tooltip'] {
    position: absolute;
    inset-block-end: 100%;
    inset-inline-start: 50%;
    z-index: 4;
    display: none;
    margin-block-end: var(--war-space-xs);
    padding: var(--war-space-xs) var(--war-space-sm);
    font-size: var(--war-font-size-sm);
    white-space: nowrap;
    color: var(--war-color-surface);
    background: var(--war-color-on-surface);
    border-radius: var(--war-radius-sm);
    transform: translateX(-50%);
    pointer-events: none;
  }
  :host(:dir(rtl)) [part~='tooltip'] {
    transform: translateX(50%);
  }
  .tip:hover [part~='tooltip'],
  .tip:focus-within [part~='tooltip'] {
    display: block;
  }
  [part~='action-spinner'] {
    width: 1em;
    height: 1em;
    border: 2px solid currentcolor;
    border-inline-end-color: transparent;
    border-radius: 50%;
    animation: war-card-spin 0.8s linear infinite;
  }
  @media (prefers-reduced-motion: reduce) {
    :host(:not([respect-reduced-motion='false'])) [part~='action-spinner'] {
      animation: none;
      border-style: dotted;
    }
  }
  .track {
    position: relative;
    inline-size: 2rem;
    block-size: 1.1rem;
    background: var(--war-color-border);
    border-radius: 999px;
  }
  .track::after {
    content: '';
    position: absolute;
    inset-block: 0.1rem;
    inset-inline-start: 0.1rem;
    inline-size: 0.9rem;
    background: var(--war-color-surface);
    border-radius: 50%;
    transition: inset-inline-start var(--war-card-duration, 0.15s)
      var(--war-card-easing, ease);
  }
  [role='switch'][aria-checked='true'] .track {
    background: var(--war-color-primary);
  }
  [role='switch'][aria-checked='true'] .track::after {
    inset-inline-start: 1rem;
  }
  [part~='action-shortcut'] {
    font: inherit;
    font-size: var(--war-font-size-sm);
    opacity: 0.75;
  }
  .confirm,
  .result {
    flex: 1 1 100%;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-space-sm);
    justify-content: var(--_ja-actions, flex-end);
  }
  .result[data-status='success'] {
    color: var(--war-color-success);
  }
  .result[data-status='error'] {
    color: var(--war-color-danger);
  }
  [part~='action-menu'] {
    position: absolute;
    z-index: 10;
    display: flex;
    flex-direction: column;
    min-width: 10rem;
    padding: var(--war-space-xs);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    box-shadow: 0 4px 12px
      color-mix(in oklab, var(--war-color-on-surface) 22%, transparent);
  }
  [part~='action-menu-item'] {
    font: inherit;
    color: inherit;
    text-align: start;
    background: transparent;
    border: 0;
    padding: var(--war-space-xs) var(--war-space-sm);
    border-radius: var(--war-radius-sm);
    cursor: pointer;
  }
  [part~='action-menu-item']:hover,
  [part~='action-menu-item']:focus-visible {
    background: color-mix(
      in oklab,
      var(--war-color-on-surface) 10%,
      transparent
    );
  }
  [part~='action-menu-item'][role='menuitemcheckbox'][aria-checked='true']::before {
    content: '\\2713 ';
  }
  [part~='action-menu-item']:disabled,
  [part~='action-menu-item'][aria-disabled='true'] {
    opacity: 0.5;
    cursor: default;
  }
`;
