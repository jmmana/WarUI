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
import { reducedMotion } from '../../base/styles.js';
import { WarElement } from '../../base/war-element.js';
import { clamp, enumOr, toneStyles } from '../../base/variants.js';
import { safeUrl } from '../chip/war-chip.js';

const AVATAR_SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const;
const AVATAR_SHAPES = ['circle', 'rounded', 'square'] as const;
const MAX_TOOLTIP_DELAY = 5000;
const DEFAULT_TOOLTIP_DELAY = 400;

export type WarAvatarSize = (typeof AVATAR_SIZES)[number];
export type WarAvatarShape = (typeof AVATAR_SHAPES)[number];

/** Detail of `war-click`. */
export interface WarAvatarClickDetail {
  value: string;
  name: string;
  href: string | undefined;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}

/** Detail of `war-select`. */
export interface WarAvatarSelectDetail {
  value: string;
  name: string;
  selected: boolean;
}

let avatarId = 0;

/** Up to two initials from a name (first letter of the first and last word). */
export function initialsOf(name: unknown): string {
  if (typeof name !== 'string') return '';
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  const letter = (word: string): string =>
    (Array.from(word)[0] ?? '').toLocaleUpperCase();
  const first = words[0] as string;
  const last = words.length > 1 ? (words[words.length - 1] as string) : '';
  return letter(first) + letter(last);
}

/**
 * Person or entity picture with an initials fallback; can be a link, a button
 * or a selectable item, and can show a tooltip with the name.
 * @tag war-avatar
 * @attr {string} name - Full name; it is the accessible name, the source of the initials and the tooltip text.
 * @attr {string} value - Identifier reported by events (default: the name).
 * @attr {string} src - Image URL (http, https or relative); initials are shown when it is unsafe or fails to load.
 * @attr {WarAvatarSize} size - `xs | sm | md | lg | xl`; invalid values fall back to `md`.
 * @attr {WarAvatarShape} shape - `circle | rounded | square`; invalid values fall back to `circle`.
 * @attr {WarTone} tone - Semantic colour role of the initials. Invalid values are ignored.
 * @attr {string} href - Makes the avatar a link; `javascript:` and `data:` URLs are ignored.
 * @attr {string} target - Link target (`_blank` adds `rel="noopener noreferrer"`).
 * @attr {boolean} interactive - Renders the avatar as a button that fires `war-click`.
 * @attr {boolean} disabled - Interactive avatars ignore clicks, leave the tab order and are marked `aria-disabled`.
 * @attr {boolean} selectable - Renders a toggle button; activating it toggles `selected`. Wins over `href`.
 * @attr {boolean} selected - Selected state, shown with a check overlay.
 * @attr {boolean} tooltip - Shows the name in a tooltip on hover or focus (not on touch). Empty names show none.
 * @attr {number} tooltip-delay - Milliseconds before the tooltip opens (0 to 5000, default 400).
 * @fires {CustomEvent<WarAvatarClickDetail>} war-click - An enabled interactive avatar was activated; cancel it to stop navigation and selection.
 * @fires {CustomEvent<WarAvatarSelectDetail>} war-select - A selectable avatar is about to toggle; cancel it to keep the state.
 * @csspart base - The link, button or image wrapper.
 * @csspart image - The picture.
 * @csspart initials - The initials fallback.
 * @csspart check - The check overlay of a selected avatar.
 * @csspart tooltip - The tooltip bubble.
 * @cssprop --war-avatar-size - Width and height (set by `size`).
 */
export class WarAvatar extends WarElement {
  static development = false;
  static override properties = {
    name: { reflect: true },
    value: { reflect: true },
    src: { reflect: true },
    size: { reflect: true },
    shape: { reflect: true },
    href: { reflect: true },
    target: { reflect: true },
    interactive: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    selectable: { type: Boolean, reflect: true },
    selected: { type: Boolean, reflect: true },
    tooltip: { type: Boolean, reflect: true },
    tooltipDelay: {
      type: Number,
      attribute: 'tooltip-delay',
      reflect: true,
    },
    broken: { state: true },
    tipOpen: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    reducedMotion,
    css`
      :host {
        display: inline-block;
        position: relative;
        vertical-align: middle;
        inline-size: var(--war-avatar-size);
        block-size: var(--war-avatar-size);
        flex: none;
        --war-avatar-size: 2.5rem;
        --war-avatar-fill: var(--war-color-neutral-container);
        --war-avatar-text: var(--war-color-on-surface);
        --war-avatar-stroke: var(--war-color-border);
        --war-avatar-radius: var(--war-radius-full);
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
        --war-avatar-size: 4.5rem;
      }
      :host([shape='rounded']) {
        --war-avatar-radius: var(--war-radius-md);
      }
      :host([shape='square']) {
        --war-avatar-radius: 0;
      }
      ${toneStyles('avatar')}
      :host(:hover),
      :host(:focus-within) {
        z-index: 1;
      }
      [part='base'] {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        inline-size: 100%;
        block-size: 100%;
        margin: 0;
        padding: 0;
        border: var(--war-border-width) solid var(--war-avatar-stroke);
        border-radius: var(--war-avatar-radius);
        background: var(--war-avatar-fill);
        color: var(--war-avatar-text);
        font: inherit;
        font-size: calc(var(--war-avatar-size) * 0.4);
        font-weight: var(--war-font-weight-semibold);
        text-decoration: none;
        overflow: hidden;
        user-select: none;
        transition:
          box-shadow 120ms ease,
          filter 120ms ease;
      }
      button[part='base'],
      a[part='base'] {
        cursor: pointer;
      }
      [part='base'][aria-disabled='true'] {
        cursor: not-allowed;
        opacity: 0.5;
      }
      @media (hover: hover) {
        button[part='base']:not([aria-disabled='true']):hover,
        a[part='base']:not([aria-disabled='true']):hover {
          filter: brightness(0.92);
        }
      }
      :host(:focus-within) [part='base']:focus-visible {
        outline: var(--war-focus-ring-width, var(--war-focus-width)) solid
          var(--war-focus-ring-color, var(--war-color-focus-ring));
        outline-offset: var(--war-focus-ring-offset, 2px);
      }
      :host([selected]) [part='base'] {
        box-shadow: 0 0 0 2px var(--war-color-primary);
      }
      [part='image'] {
        inline-size: 100%;
        block-size: 100%;
        object-fit: cover;
      }
      [part='initials'] {
        line-height: 1;
        letter-spacing: 0.02em;
      }
      [part='check'] {
        position: absolute;
        inset-block-end: 0;
        inset-inline-end: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        inline-size: 40%;
        block-size: 40%;
        border-radius: var(--war-radius-full);
        background: var(--war-color-primary);
        color: var(--war-color-on-primary);
        font-size: calc(var(--war-avatar-size) * 0.26);
        line-height: 1;
        pointer-events: none;
      }
      [part='tooltip'] {
        position: absolute;
        inset-block-end: calc(100% + var(--war-space-xs));
        inset-inline-start: 50%;
        transform: translateX(-50%);
        z-index: 2;
        inline-size: max-content;
        max-inline-size: 16rem;
        padding-block: var(--war-space-xs);
        padding-inline: var(--war-space-sm);
        border-radius: var(--war-radius-md);
        background: var(--war-color-on-surface);
        color: var(--war-color-surface);
        font-size: var(--war-font-size-sm);
        font-weight: normal;
        line-height: var(--war-line-height-normal);
        overflow-wrap: anywhere;
        text-align: center;
        pointer-events: none;
      }
      :host(:dir(rtl)) [part='tooltip'] {
        transform: translateX(50%);
      }
      @media (forced-colors: active) {
        [part='base'] {
          border-color: ButtonText;
        }
        :host([selected]) [part='base'] {
          box-shadow: none;
          outline: 2px solid Highlight;
        }
        [part='base'][aria-disabled='true'] {
          color: GrayText;
          border-color: GrayText;
        }
        [part='check'],
        [part='tooltip'] {
          background: Canvas;
          color: CanvasText;
          border: 1px solid CanvasText;
        }
      }
      @media print {
        [part='tooltip'] {
          display: none;
        }
      }
    `,
  ];

  declare name: string;
  declare value: string;
  declare src: string;
  declare size: WarAvatarSize;
  declare shape: WarAvatarShape;
  declare href: string;
  declare target: string;
  declare interactive: boolean;
  declare disabled: boolean;
  declare selectable: boolean;
  declare selected: boolean;
  declare tooltip: boolean;
  declare tooltipDelay: number;
  declare private broken: boolean;
  declare private tipOpen: boolean;

  private readonly tipId = `war-avatar-tip-${++avatarId}`;
  private tipTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    super();
    this.name = '';
    this.value = '';
    this.src = '';
    this.size = 'md';
    this.shape = 'circle';
    this.href = '';
    this.target = '';
    this.interactive = false;
    this.disabled = false;
    this.selectable = false;
    this.selected = false;
    this.tooltip = false;
    this.tooltipDelay = DEFAULT_TOOLTIP_DELAY;
    this.broken = false;
    this.tipOpen = false;
  }

  /** The identifier used in events: `value`, or the name when no value is set. */
  get resolvedValue(): string {
    return this.value || this.cleanName;
  }

  private get cleanName(): string {
    return typeof this.name === 'string' ? this.name.trim() : '';
  }

  private get safeHref(): string | undefined {
    return safeUrl(this.href, this.ownerDocument);
  }

  private get kind(): 'button' | 'link' | 'static' {
    if (this.selectable) return 'button';
    if (this.safeHref) return 'link';
    return this.interactive ? 'button' : 'static';
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('pointerenter', this.handlePointerEnter);
    this.addEventListener('pointerleave', this.hideTip);
    this.addEventListener('focusin', this.handleFocusIn);
    this.addEventListener('focusout', this.hideTip);
    this.addEventListener('keydown', this.handleKeydown);
    this.disposables.add(() => {
      this.removeEventListener('pointerenter', this.handlePointerEnter);
      this.removeEventListener('pointerleave', this.hideTip);
      this.removeEventListener('focusin', this.handleFocusIn);
      this.removeEventListener('focusout', this.hideTip);
      this.removeEventListener('keydown', this.handleKeydown);
      clearTimeout(this.tipTimer);
    });
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('size'))
      this.size = enumOr(this.size, AVATAR_SIZES, 'md');
    if (changed.has('shape'))
      this.shape = enumOr(this.shape, AVATAR_SHAPES, 'circle');
    if (changed.has('tooltipDelay'))
      this.tooltipDelay = clamp(
        this.tooltipDelay,
        0,
        MAX_TOOLTIP_DELAY,
        DEFAULT_TOOLTIP_DELAY,
      );
    if (changed.has('src')) this.broken = false;
    if (changed.has('selected')) this.selected = Boolean(this.selected);
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (
      (changed.has('interactive') ||
        changed.has('selectable') ||
        changed.has('href')) &&
      this.kind !== 'static' &&
      !this.cleanName &&
      !this.hasAttribute('aria-label')
    ) {
      devWarn(
        'war-avatar',
        'an interactive avatar needs a name as its accessible name.',
        WarAvatar.development || isDevMode(),
      );
    }
    if (!this.tooltip || !this.cleanName) this.closeTip();
  }

  private closeTip(): void {
    clearTimeout(this.tipTimer);
    this.tipTimer = undefined;
    if (this.tipOpen) this.tipOpen = false;
  }

  private openTip(immediate: boolean): void {
    if (!this.tooltip || !this.cleanName) return;
    clearTimeout(this.tipTimer);
    const delay = immediate ? 0 : this.tooltipDelay;
    if (delay === 0) {
      this.tipOpen = true;
      return;
    }
    this.tipTimer = setTimeout(() => {
      this.tipOpen = true;
    }, delay);
  }

  private readonly handlePointerEnter = (event: Event): void => {
    if ((event as PointerEvent).pointerType === 'touch') return;
    this.openTip(false);
  };

  private readonly handleFocusIn = (): void => {
    this.openTip(false);
  };

  private readonly hideTip = (): void => {
    this.closeTip();
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && this.tipOpen) {
      this.closeTip();
      event.stopPropagation();
    }
  };

  private handleClick(event: MouseEvent): void {
    if (this.disabled) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    const href = this.kind === 'link' ? this.safeHref : undefined;
    const proceed = this.emit<WarAvatarClickDetail>(
      'click',
      {
        value: this.resolvedValue,
        name: this.cleanName,
        href,
        ctrlKey: event.ctrlKey,
        metaKey: event.metaKey,
        shiftKey: event.shiftKey,
        altKey: event.altKey,
      },
      { cancelable: true },
    );
    if (!proceed) {
      event.preventDefault();
      return;
    }
    if (this.selectable) {
      const selected = !this.selected;
      const allowed = this.emit<WarAvatarSelectDetail>(
        'select',
        { value: this.resolvedValue, name: this.cleanName, selected },
        { cancelable: true },
      );
      if (allowed) this.selected = selected;
    }
  }

  private renderFace() {
    const src = this.broken ? undefined : safeUrl(this.src, this.ownerDocument);
    const initials = initialsOf(this.name);
    return html`${
      src
        ? html`<img
            part="image"
            src=${src}
            alt=""
            draggable="false"
            @error=${() => {
              this.broken = true;
            }}
          />`
        : html`<span part="initials" aria-hidden="true"
            >${initials || '?'}</span
          >`
    }${
      this.selectable && this.selected
        ? html`<span part="check" aria-hidden="true">✓</span>`
        : nothing
    }`;
  }

  override render() {
    const name = this.cleanName;
    const kind = this.kind;
    const label = name || undefined;
    const tip =
      this.tooltip && this.tipOpen && name
        ? html`<span
            part="tooltip"
            id=${this.tipId}
            role="tooltip"
            aria-hidden="true"
            >${name}</span
          >`
        : nothing;
    const click = (event: MouseEvent): void => this.handleClick(event);
    const disabled = this.disabled ? 'true' : undefined;
    const tabindex = this.disabled ? '-1' : undefined;
    if (kind === 'link') {
      const target = this.target;
      return html`<a
          part="base"
          href=${ifDefined(this.disabled ? undefined : this.safeHref)}
          role=${ifDefined(this.disabled ? 'link' : undefined)}
          target=${ifDefined(target || undefined)}
          rel=${ifDefined(target === '_blank' ? 'noopener noreferrer' : undefined)}
          aria-label=${ifDefined(label)}
          aria-disabled=${ifDefined(disabled)}
          tabindex=${ifDefined(tabindex)}
          @click=${click}
          >${this.renderFace()}</a
        >${tip}`;
    }
    if (kind === 'button') {
      return html`<button
          part="base"
          type="button"
          aria-label=${ifDefined(label)}
          aria-pressed=${ifDefined(
            this.selectable ? (this.selected ? 'true' : 'false') : undefined,
          )}
          aria-disabled=${ifDefined(disabled)}
          tabindex=${ifDefined(tabindex)}
          @click=${click}
        >
          ${this.renderFace()}</button
        >${tip}`;
    }
    return html`<span
        part="base"
        role=${label ? 'img' : 'presentation'}
        aria-label=${ifDefined(label)}
        aria-hidden=${ifDefined(label ? undefined : 'true')}
        >${this.renderFace()}</span
      >${tip}`;
  }
}

defineWarElement('avatar', WarAvatar);
