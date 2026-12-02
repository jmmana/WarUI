import {
  css,
  html,
  nothing,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { enumOr, type WarShape, type WarSize } from '../../base/variants.js';
import { LiveRegionController } from '../../controllers/live-region.js';

const AVATAR_SIZES = [
  'xs',
  'sm',
  'md',
  'lg',
  'xl',
] as const satisfies readonly WarSize[];
const AVATAR_SHAPES = [
  'circle',
  'rounded',
  'square',
] as const satisfies readonly WarShape[];
const STATUSES = {
  online: { text: 'Online', glyph: '●' },
  away: { text: 'Away', glyph: '◐' },
  busy: { text: 'Busy', glyph: '■' },
  offline: { text: 'Offline', glyph: '○' },
} as const satisfies Record<string, { text: string; glyph: string }>;
const STATUS_NAMES = Object.keys(STATUSES) as WarAvatarStatus[];
const TEXT_ALTERNATIVES = ['sr-only', 'visible', 'hidden'] as const;
const ANNOUNCE_LEVELS = ['off', 'brief', 'verbose'] as const;
const MOTIONS = ['auto', 'reduce', 'full'] as const;
/** Changes within this window are announced as one message. */
const GROUP_MS = 150;

export type WarAvatarSize = (typeof AVATAR_SIZES)[number];
export type WarAvatarShape = (typeof AVATAR_SHAPES)[number];
export type WarAvatarStatus = keyof typeof STATUSES;
export type WarAvatarTextAlternative = (typeof TEXT_ALTERNATIVES)[number];
export type WarAvatarAnnounceLevel = (typeof ANNOUNCE_LEVELS)[number];
export type WarAvatarMotion = (typeof MOTIONS)[number];

/** One documented key of the avatar. */
export interface WarAvatarKeyBinding {
  key: string;
  action: 'activate' | 'dismiss';
  description: string;
}

/** A pointer action and the keyboard path that does the same. */
export interface WarAvatarKeyboardAlternative {
  pointer: 'click' | 'hover';
  keys: readonly string[];
  label: string;
}

type Display = 'image' | 'initials' | 'placeholder';

interface Snapshot {
  name: string;
  display: Display;
  initials: string;
  status: WarAvatarStatus | undefined;
  selected: boolean;
}

function safeImageUrl(value: unknown, doc: Document): string | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined;
  const text = value.trim();
  for (const base of [doc.baseURI, 'http://localhost/']) {
    try {
      return ['http:', 'https:'].includes(new URL(text, base).protocol)
        ? text
        : undefined;
    } catch {
      /* try the next base */
    }
  }
  return undefined;
}

function displayText(snapshot: Snapshot): string {
  return snapshot.display === 'image'
    ? 'the image'
    : snapshot.display === 'initials'
      ? `initials ${snapshot.initials}`
      : 'a placeholder';
}

function changesBetween(prev: Snapshot, next: Snapshot): string[] {
  const changes: string[] = [];
  if (prev.name !== next.name)
    changes.push(next.name ? `Name changed to ${next.name}` : 'Name removed');
  if (prev.display !== next.display || prev.initials !== next.initials) {
    if (prev.display !== next.display || next.display === 'initials')
      changes.push(`Now showing ${displayText(next)}`);
  }
  if (prev.status !== next.status) {
    changes.push(
      next.status === undefined
        ? 'Status removed'
        : prev.status === undefined
          ? `Status is now ${STATUSES[next.status].text}`
          : `Status changed from ${STATUSES[prev.status].text} to ${STATUSES[next.status].text}`,
    );
  }
  if (prev.selected !== next.selected)
    changes.push(next.selected ? 'Selected' : 'No longer selected');
  return changes;
}

function summarize(changes: readonly string[]): string {
  if (!changes.length) return 'No changes.';
  const shown = changes.slice(0, 3).join('. ');
  const rest = changes.length - 3;
  return rest > 0
    ? `${shown}. And ${rest} more change${rest > 1 ? 's' : ''}.`
    : `${shown}.`;
}

const defaultOn = {
  fromAttribute: (value: string | null): boolean => value !== 'false',
};

/**
 * Image, initials or placeholder that represents a person or entity.
 * @tag war-avatar
 * @attr {string} src - Image URL (http, https or relative). Falls back to initials when it fails to load.
 * @attr {string} alt - Alternative text of the image; used as the accessible name when `label` is empty.
 * @attr {string} label - Explicit accessible name; wins over `alt` and `name`.
 * @attr {string} name - Name of the person; the fallback accessible name and the source of the initials.
 * @attr {string} initials - Initials shown without an image; derived from `name` when empty (at most three characters).
 * @attr {WarAvatarStatus} status - `online | away | busy | offline`; shown as a glyph and as text, never only as colour. Unknown values are ignored.
 * @attr {WarAvatarSize} size - `xs | sm | md | lg | xl`; invalid values fall back to `md`.
 * @attr {WarAvatarShape} shape - `circle | rounded | square`; invalid values fall back to `circle`.
 * @attr {string} description - Extra text appended to the description read by screen readers.
 * @attr {WarAvatarTextAlternative} text-alternative - `sr-only | visible | hidden`: where the text form of the image, initials and status is exposed.
 * @attr {boolean} decorative - Hide the avatar from assistive technology.
 * @attr {boolean} interactive - Render a button that can be activated by pointer, Enter or Space.
 * @attr {boolean} disabled - Remove an interactive avatar from the tab order and block activation.
 * @attr {boolean} selected - Selected state; marked with a check mark and a thicker border, not only colour.
 * @attr {string} tooltip - Details shown on hover and on focus; dismissible with Escape and persistent while hovered.
 * @attr {boolean} show-on-focus - Show the tooltip on keyboard focus (default true, `show-on-focus="false"` turns it off).
 * @attr {WarAvatarAnnounceLevel} announce-level - `off | brief | verbose`: how much of a change is announced in the polite live region (default `brief`).
 * @attr {WarAvatarMotion} motion - `auto | reduce | full`: `auto` follows `prefers-reduced-motion`.
 * @attr {boolean} touch-targets - Enlarge the hit area of interactive avatars to 44 CSS pixels (default true, `touch-targets="false"` turns it off).
 * @fires {CustomEvent<{source:'pointer'|'keyboard'}>} war-activate - Cancelable event when an interactive avatar is activated.
 * @fires {CustomEvent<{key:string,action:string}>} war-key - A key of the key map was handled.
 * @csspart anchor - Wrapper of the avatar and its tooltip.
 * @csspart base - Image, button or labelled badge.
 * @csspart media - Image, initials or placeholder.
 * @csspart status - Status glyph.
 * @csspart selected-mark - Check mark of a selected avatar.
 * @csspart tooltip - Tooltip.
 * @csspart description - Text alternative.
 * @cssprop --war-avatar-size - Width and height of the avatar.
 * @cssprop --war-avatar-background - Custom background of the initials.
 * @cssprop --war-avatar-foreground - Custom colour of the initials.
 * @cssprop --war-touch-target-size - Minimum hit area of interactive avatars (default 2.75rem).
 */
export class WarAvatar extends WarElement {
  static development = false;

  /** Every key the avatar responds to, for help screens. */
  static readonly keymap: readonly WarAvatarKeyBinding[] = [
    {
      key: 'Enter',
      action: 'activate',
      description: 'Activate the avatar (change avatar).',
    },
    {
      key: 'Space',
      action: 'activate',
      description: 'Activate the avatar (change avatar).',
    },
    {
      key: 'Escape',
      action: 'dismiss',
      description: 'Dismiss the tooltip without moving focus.',
    },
  ];

  /** Keyboard path for every pointer action. */
  static readonly keyboardAlternatives: readonly WarAvatarKeyboardAlternative[] =
    [
      {
        pointer: 'click',
        keys: ['Enter', 'Space'],
        label: 'Activate the avatar',
      },
      {
        pointer: 'hover',
        keys: ['Tab'],
        label: 'Focus the avatar to show its details',
      },
    ];

  static override properties = {
    src: { reflect: true },
    alt: { reflect: true },
    label: { reflect: true },
    name: { reflect: true },
    initials: { reflect: true },
    status: { reflect: true },
    size: { reflect: true },
    shape: { reflect: true },
    description: { reflect: true },
    textAlternative: { attribute: 'text-alternative', reflect: true },
    decorative: { type: Boolean, reflect: true },
    interactive: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    selected: { type: Boolean, reflect: true },
    tooltip: { reflect: true },
    showOnFocus: { attribute: 'show-on-focus', converter: defaultOn },
    announceLevel: { attribute: 'announce-level', reflect: true },
    motion: { reflect: true },
    touchTargets: { attribute: 'touch-targets', converter: defaultOn },
    imageFailed: { state: true },
    tooltipOpen: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        display: inline-block;
        max-inline-size: 100%;
        vertical-align: middle;
        --war-avatar-size: 2.5rem;
      }
      :host([hidden]) {
        display: none;
      }
      :host([size='xs']) {
        --war-avatar-size: 1.5rem;
      }
      :host([size='sm']) {
        --war-avatar-size: 2rem;
      }
      :host([size='lg']) {
        --war-avatar-size: 3.5rem;
      }
      :host([size='xl']) {
        --war-avatar-size: 5rem;
      }
      [part='wrapper'] {
        display: inline-flex;
        flex-direction: column;
        gap: var(--war-space-xs);
        max-inline-size: 100%;
      }
      [part='anchor'] {
        position: relative;
        display: inline-block;
        align-self: flex-start;
      }
      [part='base'] {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        inline-size: var(--war-avatar-size);
        block-size: var(--war-avatar-size);
        margin: 0;
        padding: 0;
        border: var(--war-border-width) solid var(--war-color-border-subtle);
        border-radius: 50%;
        background: transparent;
        color: inherit;
        font: inherit;
        font-size: calc(var(--war-avatar-size) * 0.4);
        line-height: 1;
      }
      :host([shape='rounded']) [part='base'] {
        border-radius: var(--war-radius-md);
      }
      :host([shape='square']) [part='base'] {
        border-radius: 0;
      }
      button[part='base'] {
        cursor: pointer;
      }
      button[part='base']:disabled {
        cursor: default;
        opacity: 0.6;
      }
      [part='base'][data-touch-target]::after {
        content: '';
        position: absolute;
        inset: min(
          0px,
          calc((100% - var(--war-touch-target-size, 2.75rem)) / 2)
        );
      }
      [part='media'] {
        display: flex;
        align-items: center;
        justify-content: center;
        inline-size: 100%;
        block-size: 100%;
        overflow: hidden;
        border-radius: inherit;
        background: var(
          --war-avatar-background,
          var(--war-color-primary-container)
        );
        color: var(
          --war-avatar-foreground,
          var(--war-color-on-primary-container)
        );
        font-weight: var(--war-font-weight-semibold);
        text-transform: uppercase;
        user-select: none;
      }
      [part='media'] img {
        inline-size: 100%;
        block-size: 100%;
        object-fit: cover;
      }
      [part='media'] svg {
        inline-size: 70%;
        block-size: 70%;
      }
      [part='status'],
      [part='selected-mark'] {
        position: absolute;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        inline-size: max(0.75rem, 35%);
        block-size: max(0.75rem, 35%);
        border: var(--war-border-width) solid var(--war-color-surface);
        border-radius: 50%;
        font-size: max(0.5rem, calc(var(--war-avatar-size) * 0.2));
        line-height: 1;
      }
      [part='status'] {
        inset-block-end: 0;
        inset-inline-end: 0;
        background: var(--war-color-neutral);
        color: var(--war-color-on-neutral);
      }
      [part='status'][data-status='online'] {
        background: var(--war-color-success);
        color: var(--war-color-on-success);
        animation: war-avatar-pulse 3s ease-in-out infinite;
      }
      [part='status'][data-status='away'] {
        background: var(--war-color-warning);
        color: var(--war-color-on-warning);
      }
      [part='status'][data-status='busy'] {
        background: var(--war-color-danger);
        color: var(--war-color-on-danger);
      }
      [part='selected-mark'] {
        inset-block-start: 0;
        inset-inline-end: 0;
        background: var(--war-color-primary);
        color: var(--war-color-on-primary);
      }
      :host([selected]) [part='base'] {
        border-color: var(--war-color-primary);
        box-shadow: 0 0 0 var(--war-border-width) var(--war-color-primary);
      }
      [part='tooltip'] {
        position: absolute;
        inset-block-start: 100%;
        inset-inline-start: 0;
        z-index: 1;
        inline-size: max-content;
        max-inline-size: 16rem;
        margin-block-start: var(--war-space-xs);
        padding: var(--war-space-xs) var(--war-space-sm);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-sm);
        overflow-wrap: anywhere;
      }
      [part='tooltip'][hidden] {
        display: none;
      }
      [part='description'] {
        font-size: var(--war-font-size-sm);
        overflow-wrap: anywhere;
      }
      .sr-only {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        margin: -1px;
        padding: 0;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      @keyframes war-avatar-pulse {
        0%,
        100% {
          opacity: 1;
        }
        50% {
          opacity: 0.7;
        }
      }
      :host([motion='reduce']) *,
      :host([motion='reduce']) *::before,
      :host([motion='reduce']) *::after {
        animation: none !important;
        transition: none !important;
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([motion='full'])) *,
        :host(:not([motion='full'])) *::before,
        :host(:not([motion='full'])) *::after {
          animation: none !important;
          transition: none !important;
        }
      }
      @media (forced-colors: active) {
        [part='base'],
        [part='tooltip'],
        [part='status'],
        [part='selected-mark'] {
          border-color: CanvasText;
          outline-color: Highlight;
        }
        [part='media'],
        [part='status'],
        [part='selected-mark'],
        [part='tooltip'] {
          background: Canvas;
          color: CanvasText;
        }
        :host([selected]) [part='base'] {
          border-width: calc(var(--war-border-width) * 3);
          border-color: Highlight;
          box-shadow: none;
        }
        button[part='base']:disabled {
          border-color: GrayText;
          color: GrayText;
          opacity: 1;
        }
      }
      @media print {
        [part='tooltip'] {
          display: none;
        }
      }
    `,
  ];

  declare src: string | undefined;
  declare alt: string;
  declare label: string;
  declare name: string;
  declare initials: string;
  declare status: WarAvatarStatus | undefined;
  declare size: WarAvatarSize;
  declare shape: WarAvatarShape;
  declare description: string;
  declare textAlternative: WarAvatarTextAlternative;
  declare decorative: boolean;
  declare interactive: boolean;
  declare disabled: boolean;
  declare selected: boolean;
  declare tooltip: string;
  declare showOnFocus: boolean;
  declare announceLevel: WarAvatarAnnounceLevel;
  declare motion: WarAvatarMotion;
  declare touchTargets: boolean;
  declare private imageFailed: boolean;
  declare private tooltipOpen: boolean;

  private readonly live = new LiveRegionController(this, { debounce: 0 });
  private announced: Snapshot | undefined;
  private described: Snapshot | undefined;
  private groupTimer: ReturnType<typeof setTimeout> | undefined;
  private restoreFocus = false;
  private hovered = false;
  private focused = false;

  constructor() {
    super();
    this.alt = '';
    this.label = '';
    this.name = '';
    this.initials = '';
    this.size = 'md';
    this.shape = 'circle';
    this.description = '';
    this.textAlternative = 'sr-only';
    this.decorative = false;
    this.interactive = false;
    this.disabled = false;
    this.selected = false;
    this.tooltip = '';
    this.showOnFocus = true;
    this.announceLevel = 'brief';
    this.motion = 'auto';
    this.touchTargets = true;
    this.imageFailed = false;
    this.tooltipOpen = false;
  }

  /** Computed accessible name: `label`, then `alt`, then `name`. */
  get accessibleName(): string {
    return this.label.trim() || this.alt.trim() || this.name.trim();
  }

  /** Initials shown without an image. */
  get initialsText(): string {
    const explicit = this.initials.trim();
    const source = explicit || this.name.trim();
    if (!source) return '';
    const letters = explicit
      ? [...explicit]
      : (() => {
          const words = source.split(/\s+/);
          return [
            ...[...(words[0] ?? '')].slice(0, 1),
            ...(words.length > 1
              ? [...(words[words.length - 1] ?? '')].slice(0, 1)
              : []),
          ];
        })();
    return letters.slice(0, 3).join('').toUpperCase();
  }

  /** What is drawn: the image, the initials or a placeholder. */
  get display(): Display {
    if (
      safeImageUrl(this.src, this.ownerDocument) !== undefined &&
      !this.imageFailed
    )
      return 'image';
    return this.initialsText ? 'initials' : 'placeholder';
  }

  /** True when motion is reduced, by the attribute or by the system preference. */
  get reducedMotion(): boolean {
    if (this.motion === 'reduce') return true;
    if (this.motion === 'full') return false;
    return (
      this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      ).matches ?? false
    );
  }

  /** Help text listing every key, for help screens. */
  get keymapHelp(): string {
    return WarAvatar.keymap
      .map(({ key, description }) => `${key}: ${description}`)
      .join(' ');
  }

  /** Keyboard path for every pointer action. */
  get keyboardAlternatives(): readonly WarAvatarKeyboardAlternative[] {
    return WarAvatar.keyboardAlternatives;
  }

  /** Summary of the image, initials and status as one readable text. */
  describe(): string {
    const snapshot = this.snapshot();
    const parts: string[] = [
      snapshot.display === 'image'
        ? 'Showing the image.'
        : snapshot.display === 'initials'
          ? `Showing initials ${snapshot.initials}.`
          : 'No image or initials.',
    ];
    if (snapshot.status)
      parts.push(`Status: ${STATUSES[snapshot.status].text}.`);
    if (snapshot.selected) parts.push('Selected.');
    const extra = this.description.trim();
    if (extra) parts.push(extra);
    return parts.join(' ');
  }

  /** What changed since the last call to `describeChanges()` (or since the first render). */
  get changeSummary(): string {
    return summarize(
      this.described ? changesBetween(this.described, this.snapshot()) : [],
    );
  }

  /** Returns the change summary, announces it politely and starts a new baseline. */
  describeChanges(): string {
    const summary = this.changeSummary;
    this.described = this.snapshot();
    if (this.announceLevel !== 'off') this.live.announce(summary);
    return summary;
  }

  /** Sends a message through the polite live region (ignored when `announce-level` is `off`). */
  announce(message: string): void {
    if (this.announceLevel === 'off' || !message) return;
    this.live.announce(message);
  }

  /** Focuses the control; avatars that cannot take focus ignore the call. */
  override focus(options?: FocusOptions): void {
    this.control?.focus(options);
  }

  private get focusable(): boolean {
    return !this.decorative && (this.interactive || !!this.tooltip.trim());
  }

  private get control(): HTMLElement | null {
    const base = this.renderRoot?.querySelector<HTMLElement>('[part=base]');
    if (!base) return null;
    return this.focusable && !(this.interactive && this.disabled) ? base : null;
  }

  private snapshot(): Snapshot {
    return {
      name: this.accessibleName,
      display: this.display,
      initials: this.initialsText,
      status: this.status,
      selected: this.selected,
    };
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('size')) this.size = enumOr(this.size, AVATAR_SIZES, 'md');
    if (changed.has('shape'))
      this.shape = enumOr(this.shape, AVATAR_SHAPES, 'circle');
    if (changed.has('status') && this.status !== undefined)
      this.status = enumOr(this.status, STATUS_NAMES, undefined);
    if (changed.has('textAlternative'))
      this.textAlternative = enumOr(
        this.textAlternative,
        TEXT_ALTERNATIVES,
        'sr-only',
      );
    if (changed.has('announceLevel'))
      this.announceLevel = enumOr(this.announceLevel, ANNOUNCE_LEVELS, 'brief');
    if (changed.has('motion'))
      this.motion = enumOr(this.motion, MOTIONS, 'auto');
    if (changed.has('src')) this.imageFailed = false;
    if (changed.has('tooltip') && !this.tooltip.trim())
      this.tooltipOpen = false;
    // Remember whether the control that is about to change holds focus.
    const active = this.renderRoot?.querySelector('[part=base]');
    if (
      active &&
      this.shadowRoot?.activeElement === active &&
      (changed.has('interactive') ||
        changed.has('disabled') ||
        changed.has('tooltip') ||
        changed.has('decorative'))
    )
      this.restoreFocus = true;
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (this.restoreFocus) {
      this.restoreFocus = false;
      this.keepFocus();
    }
    if (
      !this.decorative &&
      !this.accessibleName &&
      (changed.has('label') ||
        changed.has('alt') ||
        changed.has('name') ||
        changed.has('decorative'))
    ) {
      devWarn(
        'war-avatar',
        'requires a label, alt or name as its accessible name, or set decorative.',
        WarAvatar.development || isDevMode(),
      );
    }
    const current = this.snapshot();
    this.described ??= current;
    if (!this.announced) {
      this.announced = current;
      return;
    }
    if (changesBetween(this.announced, current).length)
      this.queueAnnouncement();
  }

  /** Keeps focus on the control, or on the host when the control is gone or can no longer take focus. */
  private keepFocus(): void {
    const control = this.control;
    if (control) {
      control.focus();
      return;
    }
    this.tabIndex = -1;
    HTMLElement.prototype.focus.call(this);
    this.addEventListener('blur', () => this.removeAttribute('tabindex'), {
      once: true,
    });
  }

  private queueAnnouncement(): void {
    if (this.announceLevel === 'off') return;
    if (this.groupTimer !== undefined) clearTimeout(this.groupTimer);
    this.groupTimer = setTimeout(() => {
      this.groupTimer = undefined;
      const previous = this.announced;
      const current = this.snapshot();
      this.announced = current;
      if (!previous) return;
      const changes = changesBetween(previous, current);
      if (!changes.length || this.announceLevel === 'off') return;
      const summary = summarize(changes);
      this.live.announce(
        this.announceLevel === 'verbose'
          ? `${summary} ${this.describe()}`
          : summary,
      );
    }, GROUP_MS);
  }

  override disconnectedCallback(): void {
    if (this.groupTimer !== undefined) clearTimeout(this.groupTimer);
    this.groupTimer = undefined;
    super.disconnectedCallback();
  }

  private readonly handleClick = (event: MouseEvent): void => {
    if (!this.interactive) return;
    if (this.disabled) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    // A keyboard-triggered click has no pointer position (`detail` is 0).
    const source = event.detail === 0 ? 'keyboard' : 'pointer';
    if (!this.emit('activate', { source }, { cancelable: true })) return;
    if (this.announceLevel === 'verbose')
      this.live.announce(`${this.accessibleName || 'Avatar'} activated.`);
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (event.isComposing) return;
    if (event.key === 'Escape') {
      if (!this.tooltipOpen) return;
      this.tooltipOpen = false;
      this.emit('key', { key: 'Escape', action: 'dismiss' });
      return;
    }
    if (!this.interactive || this.disabled) return;
    if (event.key === 'Enter' || event.key === ' ') {
      // Held keys must not repeat the action.
      if (event.repeat) {
        event.preventDefault();
        return;
      }
      this.emit('key', {
        key: event.key === ' ' ? 'Space' : 'Enter',
        action: 'activate',
      });
    }
  };

  private openTooltip(): void {
    if (this.tooltip.trim()) this.tooltipOpen = true;
  }

  private readonly handleEnter = (): void => {
    this.hovered = true;
    this.openTooltip();
  };

  private readonly handleLeave = (): void => {
    this.hovered = false;
    if (!this.focused) this.tooltipOpen = false;
  };

  private readonly handleFocusin = (): void => {
    this.focused = true;
    if (this.showOnFocus) this.openTooltip();
  };

  private readonly handleFocusout = (): void => {
    this.focused = false;
    if (!this.hovered) this.tooltipOpen = false;
  };

  private renderMedia() {
    const display = this.display;
    if (display === 'image') {
      return html`<img
        src=${ifDefined(safeImageUrl(this.src, this.ownerDocument))}
        alt=""
        @error=${() => {
          this.imageFailed = true;
        }}
      />`;
    }
    if (display === 'initials')
      return html`<span aria-hidden="true">${this.initialsText}</span>`;
    return html`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="8" r="4" fill="currentColor"></circle>
      <path d="M4 21a8 8 0 0 1 16 0z" fill="currentColor"></path>
    </svg>`;
  }

  override render() {
    const name = this.accessibleName;
    const tooltip = this.tooltip.trim();
    const mode = this.textAlternative;
    const describedBy = [
      mode !== 'hidden' ? 'description' : '',
      tooltip ? 'tooltip' : '',
      this.interactive && this.announceLevel === 'verbose' ? 'keys' : '',
    ]
      .filter(Boolean)
      .join(' ');
    const status = this.status ? STATUSES[this.status] : undefined;
    const content = html`
      <span part="media">${this.renderMedia()}</span>
      ${
        status
          ? html`<span
              part="status"
              data-status=${this.status}
              aria-hidden="true"
              >${status.glyph}</span
            >`
          : nothing
      }
      ${
        this.selected
          ? html`<span part="selected-mark" aria-hidden="true">✓</span>`
          : nothing
      }
    `;
    const touch = this.focusable && this.touchTargets;
    const control = this.decorative
      ? html`<span part="base" role="none" aria-hidden="true">${content}</span>`
      : this.interactive
        ? html`<button
            part="base"
            type="button"
            ?disabled=${this.disabled}
            ?data-touch-target=${touch}
            aria-label=${ifDefined(name || undefined)}
            aria-describedby=${ifDefined(describedBy || undefined)}
            @click=${this.handleClick}
          >
            ${content}
          </button>`
        : html`<span
            part="base"
            role="img"
            tabindex=${ifDefined(tooltip ? 0 : undefined)}
            ?data-touch-target=${touch}
            aria-label=${ifDefined(name || undefined)}
            aria-describedby=${ifDefined(describedBy || undefined)}
            >${content}</span
          >`;
    return html`<span
      part="wrapper"
      @keydown=${this.handleKeydown}
      @focusin=${this.handleFocusin}
      @focusout=${this.handleFocusout}
    >
      <span
        part="anchor"
        @mouseenter=${this.handleEnter}
        @mouseleave=${this.handleLeave}
      >
        ${control}
        ${
          tooltip && !this.decorative
            ? html`<span
                id="tooltip"
                part="tooltip"
                role="tooltip"
                ?hidden=${!this.tooltipOpen}
                >${tooltip}</span
              >`
            : nothing
        }
      </span>
      ${
        mode !== 'hidden' && !this.decorative
          ? html`<span
              id="description"
              part="description"
              class=${mode === 'sr-only' ? 'sr-only' : ''}
              >${this.describe()}</span
            >`
          : nothing
      }
      ${
        this.interactive && !this.decorative
          ? html`<span id="keys" class="sr-only">${this.keymapHelp}</span>`
          : nothing
      }
    </span>`;
  }
}

defineWarElement('avatar', WarAvatar);
