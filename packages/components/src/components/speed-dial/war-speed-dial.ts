import { css, type CSSResultGroup, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { fabTesting } from '../fab/fab-testing.js';
import { WarFab, type WarFabAction } from '../fab/war-fab.js';

export type WarSpeedDialColorIntent =
  'default' | 'primary' | 'accent' | 'danger';
/** One action; `color` accents its button. */
export interface WarSpeedDialAction extends WarFabAction {
  color?: WarSpeedDialColorIntent;
}
export type WarSpeedDialDirectionName = 'up' | 'down' | 'left' | 'right';
export type WarSpeedDialCorner =
  'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';
export type WarSpeedDialShape = 'circle' | 'rounded' | 'square';
export type WarSpeedDialAlign = 'start' | 'center' | 'end';
export interface WarSpeedDialResponsiveRule {
  minWidth?: number;
  maxWidth?: number;
  direction: WarSpeedDialDirectionName;
}
export interface WarSpeedDialSelectDetail {
  id: string;
  label: string;
  action: WarSpeedDialAction;
}
export interface WarSpeedDialToggleDetail {
  open: boolean;
}
export interface WarSpeedDialHistoryEntry {
  type: 'open' | 'close' | 'select';
  id: string;
}
export interface WarSpeedDialBox {
  top: number;
  left: number;
  bottom: number;
  right: number;
  width: number;
  height: number;
}

const HISTORY_LIMIT = 50;
const GAPS: Record<string, string> = {
  xs: 'var(--war-space-2xs, 0.25rem)',
  sm: 'var(--war-space-xs, 0.5rem)',
  md: 'var(--war-space-sm, 0.75rem)',
  lg: 'var(--war-space-md, 1rem)',
};
const defaultTrue = {
  fromAttribute: (value: string | null) => value !== 'false',
  toAttribute: (value: boolean) => (value ? null : 'false'),
};

/**
 * The preferred direction when it has `needed` pixels of room, otherwise the
 * side with the most room.
 */
export function resolveSafeDirection(
  preferred: WarSpeedDialDirectionName,
  trigger: WarSpeedDialBox,
  bounds: WarSpeedDialBox,
  needed = 200,
): WarSpeedDialDirectionName {
  const room = {
    up: trigger.top - bounds.top,
    down: bounds.bottom - trigger.bottom,
    left: trigger.left - bounds.left,
    right: bounds.right - trigger.right,
  };
  if (room[preferred] >= needed) return preferred;
  return (Object.keys(room) as WarSpeedDialDirectionName[]).reduce(
    (best, side) => (room[side] > room[best] ? side : best),
    preferred,
  );
}

const escape = (value: string) =>
  value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

/** Server markup: a native button of the same size until the element upgrades. */
export function renderStaticWarSpeedDial(options: {
  label: string;
  icon?: string;
}): string {
  const label = escape(options.label);
  const icon = escape(options.icon ?? '+');
  return `<war-speed-dial label="${label}" icon="${icon}"><button slot="fallback" type="button" aria-label="${label}">${icon}</button></war-speed-dial>`;
}

/** Test driver that uses the public surface of the element. */
export function createSpeedDialDriver(dial: WarSpeedDial) {
  return fabTesting(dial);
}

/**
 * A floating button that fans out related actions. It is `war-fab` with the
 * dial as its main purpose: everything of the FAB applies.
 * @tag war-speed-dial
 * @slot trigger - Custom content of the trigger button.
 * @fires {CustomEvent<WarSpeedDialToggleDetail>} war-toggle - The dial opened or closed.
 * @fires {CustomEvent<WarSpeedDialSelectDetail>} war-select - An action was chosen; cancel it to keep the dial open.
 * @csspart base - The trigger button.
 * @csspart icon - Trigger icon.
 * @csspart actions - Action list.
 * @csspart action - One action button.
 * @csspart action-label - Label of an action.
 */
export class WarSpeedDial extends WarFab {
  static override properties = {
    ...WarFab.properties,
    defaultOpen: { type: Boolean, attribute: 'default-open' },
    staticLabels: { converter: defaultTrue, attribute: 'static-labels' },
    reverseActions: { type: Boolean, attribute: 'reverse-actions' },
    actionShape: { reflect: true, attribute: 'action-shape' },
    gap: {},
    dialPlacement: { attribute: 'placement' },
    fixed: { type: Boolean },
    align: { reflect: true },
    responsiveDirection: { attribute: false },
    closeOnScroll: { type: Boolean, attribute: 'close-on-scroll' },
    closeOnOutsideClick: {
      converter: defaultTrue,
      attribute: 'close-on-outside-click',
    },
    animated: { converter: defaultTrue },
    transitionDuration: { type: Number, attribute: 'transition-duration' },
    trackHistory: { type: Boolean, attribute: 'track-history' },
    autoFocusFirstAction: {
      type: Boolean,
      attribute: 'auto-focus-first-action',
    },
    announceState: { type: Boolean, attribute: 'announce-state' },
    unstyled: { type: Boolean, reflect: true },
  };

  static override styles: CSSResultGroup = [
    WarFab.styles,
    css`
      :host {
        --war-fab-fill: var(
          --war-speed-dial-trigger-bg,
          var(--war-color-primary)
        );
        --war-fab-text: var(
          --war-speed-dial-trigger-fg,
          var(--war-color-on-primary)
        );
        --war-fab-action-background: var(--war-speed-dial-action-bg);
        --war-fab-action-foreground: var(--war-speed-dial-action-fg);
        --war-fab-action-label-max-inline-size: var(
          --war-speed-dial-label-max-width,
          16rem
        );
        font-family: var(--war-speed-dial-font-family, inherit);
        user-select: none;
        touch-action: manipulation;
      }
      :host([action-shape='rounded']) [part~='action'] {
        border-radius: var(--war-radius-md);
      }
      :host([action-shape='square']) [part~='action'] {
        border-radius: 0;
      }
      :host([align='start']) [part~='actions'] {
        align-items: flex-start;
      }
      :host([align='center']) [part~='actions'] {
        align-items: center;
      }
      :host([align='end']) [part~='actions'] {
        align-items: flex-end;
      }
      [part~='action'][data-intent='primary'] {
        background: var(--war-color-primary);
        color: var(--war-color-on-primary);
      }
      [part~='action'][data-intent='accent'] {
        background: var(--war-color-primary-container);
        color: var(--war-color-on-primary-container);
      }
      [part~='action'][data-intent='danger'] {
        background: var(--war-color-danger);
        color: var(--war-color-on-danger);
      }
      [part~='action']:hover {
        filter: brightness(0.95);
      }
      [part~='action']:active {
        transform: scale(0.95);
      }
      :host([unstyled]) [part~='base'],
      :host([unstyled]) [part~='action'] {
        all: unset;
        cursor: pointer;
      }
    `,
  ];

  declare defaultOpen: boolean;
  /** Keeps every action label visible. */
  declare staticLabels: boolean;
  declare reverseActions: boolean;
  declare actionShape: WarSpeedDialShape;
  /** `xs`, `sm`, `md`, `lg` or any CSS length between actions. */
  declare gap: string;
  /** Corner of the container or viewport; the FAB `position`. */
  declare dialPlacement: WarSpeedDialCorner | undefined;
  /** Floats over the viewport. */
  declare fixed: boolean;
  declare align: WarSpeedDialAlign | undefined;
  declare responsiveDirection:
    readonly WarSpeedDialResponsiveRule[] | undefined;
  declare closeOnScroll: boolean;
  declare closeOnOutsideClick: boolean;
  declare animated: boolean;
  declare transitionDuration: number | undefined;
  declare trackHistory: boolean;
  declare autoFocusFirstAction: boolean;
  declare announceState: boolean;
  /** Drops the built-in surface of the buttons. */
  declare unstyled: boolean;

  private history: WarSpeedDialHistoryEntry[] = [];
  private keyboard = false;

  constructor() {
    super();
    this.icon = '+';
    this.menu = true;
    this.defaultOpen = false;
    this.staticLabels = true;
    this.reverseActions = false;
    this.actionShape = 'circle';
    this.gap = '';
    this.fixed = false;
    this.closeOnScroll = false;
    this.closeOnOutsideClick = true;
    this.animated = true;
    this.trackHistory = false;
    this.autoFocusFirstAction = false;
    this.announceState = false;
    this.unstyled = false;
    this.addEventListener('keydown', (event) => {
      this.keyboard = event.key === 'Enter' || event.key === ' ';
    });
    this.addEventListener('pointerdown', () => (this.keyboard = false));
    this.addEventListener('war-open-change', (event) => {
      const { open, reason } = (
        event as CustomEvent<{ open: boolean; reason: string }>
      ).detail;
      if (!open && reason === 'outside' && !this.closeOnOutsideClick)
        event.preventDefault();
    });
    // A modified click belongs to the browser, not to the dial.
    this.addEventListener(
      'click',
      (event) => {
        if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)
          event.stopImmediatePropagation();
      },
      { capture: true },
    );
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // `slot="trigger"` is the FAB's own content slot under a clearer name.
    for (const child of this.querySelectorAll(':scope > [slot="trigger"]'))
      child.removeAttribute('slot');
    const view = this.ownerDocument.defaultView;
    const scroll = (event: Event) => {
      if (this.closeOnScroll && this.open && event.target !== this)
        this.closeDial();
    };
    const resize = () => this.applyResponsive();
    this.ownerDocument.addEventListener('scroll', scroll, true);
    view?.addEventListener('resize', resize);
    this.disposables.add(() => {
      this.ownerDocument.removeEventListener('scroll', scroll, true);
      view?.removeEventListener('resize', resize);
    });
    if (!this.hasUpdated && this.defaultOpen) this.open = true;
  }

  /** Sets the open state without asking. */
  setOpen(open: boolean): void {
    this.open = open;
  }

  openDial(): void {
    this.open = true;
  }

  closeDial(): void {
    this.open = false;
  }

  toggleDial(): void {
    this.open = !this.open;
  }

  focusTrigger(options?: FocusOptions): void {
    this.shadowRoot
      ?.querySelector<HTMLElement>('[part~="base"]')
      ?.focus(options);
  }

  focusFirstAction(options?: FocusOptions): void {
    this.shadowRoot
      ?.querySelector<HTMLElement>('[data-action]')
      ?.focus(options);
  }

  /** Actions currently in the dial. */
  getActionCount(): number {
    return this.getState().actions.length;
  }

  getActionHistory(): readonly WarSpeedDialHistoryEntry[] {
    return [...this.history];
  }

  clearActionHistory(): void {
    this.history = [];
  }

  private remember(type: WarSpeedDialHistoryEntry['type'], id: string): void {
    if (!this.trackHistory) return;
    this.history.push({ type, id });
    if (this.history.length > HISTORY_LIMIT) this.history.shift();
  }

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    const allowed = super.emit(name, detail, options);
    if (name !== 'action') return allowed;
    const chosen = detail as unknown as WarSpeedDialSelectDetail;
    this.remember('select', chosen.id);
    const select = super.emit('select', detail, { cancelable: true });
    return allowed && select;
  }

  private applyResponsive(): void {
    const width = this.ownerDocument.defaultView?.innerWidth ?? 0;
    const rule = this.responsiveDirection?.find(
      (entry) =>
        width >= (entry.minWidth ?? 0) &&
        width <= (entry.maxWidth ?? Infinity),
    );
    if (rule) this.dialDirection = rule.direction;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('staticLabels'))
      this.showLabels = this.staticLabels ? 'always' : 'hover';
    if (changed.has('dialPlacement')) this.position = this.dialPlacement;
    if (changed.has('fixed') && (this.fixed || changed.get('fixed')))
      this.mode = this.fixed ? 'fixed' : 'anchored';
    if (changed.has('animated') && !this.animated) this.motion = 'reduce';
    else if (changed.get('animated') === false) this.motion = 'auto';
    if (changed.has('responsiveDirection')) this.applyResponsive();
    super.willUpdate(changed);
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    if (changed.has('gap') && this.gap)
      this.style.setProperty(
        '--war-fab-action-gap',
        GAPS[this.gap] ?? this.gap,
      );
    if (changed.has('transitionDuration') && this.transitionDuration)
      this.style.setProperty(
        '--war-duration-fast',
        `${this.transitionDuration}ms`,
      );
    this.paint();
    this.dataset['warOpen'] = String(this.open);
    this.dataset['warDirection'] = this.dialDirection;
    this.dataset['warColor'] = this.color;
    this.dataset['warCount'] = String(this.getActionCount());
    if (changed.has('open') && changed.get('open') !== undefined) {
      this.remember(this.open ? 'open' : 'close', '');
      this.emit('toggle', { open: this.open });
      if (this.announceState) {
        this.announceLevel = 'verbose';
        this.announceKey(this.open ? 'opened' : 'closed', {
          count: this.getActionCount(),
        });
      }
      if (this.open && this.autoFocusFirstAction && this.keyboard)
        this.focusFirstAction();
    }
  }

  /** Puts reversed order and intent colours on the rendered actions. */
  private paint(): void {
    const list = this.shadowRoot?.querySelector<HTMLElement>(
      '[part~="actions"]',
    );
    if (list) list.toggleAttribute('data-reverse', this.reverseActions);
    const actions = (this.actions ?? []) as readonly WarSpeedDialAction[];
    this.shadowRoot
      ?.querySelectorAll<HTMLElement>('[data-action]')
      .forEach((node, index) => {
        const action = actions.find(
          (entry) => (entry?.id ?? entry?.label) === node.dataset['id'],
        );
        if (action?.color) node.dataset['intent'] = action.color;
        else delete node.dataset['intent'];
        const row = node.closest<HTMLElement>('li') ?? node;
        row.style.order = this.reverseActions ? String(-index) : '';
      });
  }
}

/** Registers an independent copy as `<prefix>-speed-dial`. */
export function registerWarSpeedDial(
  prefix: string,
  registry: CustomElementRegistry = customElements,
): string {
  const tag = `${prefix}-speed-dial`;
  if (registry.get(tag)) return tag;
  return defineWarElement('speed-dial', class extends WarSpeedDial {}, {
    prefix,
    registry,
  });
}

defineWarElement('speed-dial', WarSpeedDial);
