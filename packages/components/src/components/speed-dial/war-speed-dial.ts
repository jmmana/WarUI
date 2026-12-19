import type { CSSResultGroup, PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarFab } from '../fab/war-fab.js';
import type * as Responsive from './features/responsive.js';
import { defineFeatures } from '../../base/features.js';
import { resolveSafeDirection } from './speed-dial-direction.js';
import { applyActionOrder } from './speed-dial-actions-order.js';
import { GAPS, HISTORY_LIMIT, defaultTrue } from './speed-dial-constants.js';
import { speedDialStyles } from './speed-dial-styles.js';
import type { WarSpeedDialAction, WarSpeedDialAlign, WarSpeedDialCorner, WarSpeedDialHistoryEntry, WarSpeedDialResponsiveRule, WarSpeedDialSelectDetail, WarSpeedDialShape, WarSpeedDialToggleDetail } from './speed-dial-types.js';

export { createSpeedDialDriver } from './speed-dial-driver.js';
export { resolveSafeDirection };
export { renderStaticWarSpeedDial } from './speed-dial-static.js';
export type {
  WarSpeedDialAction,
  WarSpeedDialAlign,
  WarSpeedDialBox,
  WarSpeedDialColorIntent,
  WarSpeedDialCorner,
  WarSpeedDialDirectionName,
  WarSpeedDialHistoryEntry,
  WarSpeedDialResponsiveRule,
  WarSpeedDialSelectDetail,
  WarSpeedDialShape,
  WarSpeedDialToggleDetail,
} from './speed-dial-types.js';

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
  static override features = defineFeatures({
    ...WarFab.features,
    look: {
      props: { actionShape: 'circle', align: undefined, unstyled: false },
      load: () => import('./features/look.js'),
    },
    responsive: {
      props: { responsiveDirection: undefined },
      load: () => import('./features/responsive.js'),
    },
  });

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

  static override styles: CSSResultGroup = [WarFab.styles, speedDialStyles];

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
    const resize = () =>
      this.feature<typeof Responsive>('responsive')?.apply(this);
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

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('staticLabels'))
      this.showLabels = this.staticLabels ? 'always' : 'hover';
    if (changed.has('dialPlacement')) this.position = this.dialPlacement;
    if (changed.has('fixed') && (this.fixed || changed.get('fixed')))
      this.mode = this.fixed ? 'fixed' : 'anchored';
    if (changed.has('animated') && !this.animated) this.motion = 'reduce';
    else if (changed.get('animated') === false) this.motion = 'auto';
    if (changed.has('responsiveDirection'))
      this.feature<typeof Responsive>('responsive')?.apply(this);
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
    applyActionOrder(this);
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
