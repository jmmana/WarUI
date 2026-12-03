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
import {
  WAR_APPEARANCES,
  WAR_TONES,
  enumOr,
  toneStyles,
  type WarAppearance,
  type WarSize,
  type WarTone,
} from '../../base/variants.js';

const BUTTON_SIZES = ['sm', 'md', 'lg'] as const satisfies readonly WarSize[];
const LOADING_LABELS = ['keep', 'hide', 'replace'] as const;

export type WarButtonVariant = WarButton['variant'];
export type WarButtonSize = (typeof BUTTON_SIZES)[number];
export type WarButtonType = WarButton['type'];

/**
 * Themed native button or link.
 * @tag war-button
 * @attr {WarButtonVariant} variant - Visual emphasis.
 * @attr {WarButtonSize} size - Size of the control (`sm | md | lg`, subset of the shared size scale; invalid values fall back to `md`).
 * @attr {WarTone} tone - Semantic colour role; overrides the colour of the variant. Invalid values are ignored.
 * @attr {WarAppearance} appearance - Fill treatment: `filled | outlined | soft`. Invalid values are ignored.
 * @attr {boolean} full-width - Fill the available inline space.
 * @attr {boolean} icon-only - Display the default slot as an icon.
 * @attr {string} label - Explicit accessible name.
 * @attr {boolean} loading - Pending state blocks activation.
 * @attr {string} label-while-loading - What happens to the label while `loading`: `keep` (default), `hide` (visually hidden, still the accessible name) or `replace` (shows `loading-text`).
 * @attr {string} loading-text - Replacement label used by `label-while-loading="replace"`.
 * @attr {boolean} preserve-width - Keeps the button's width while `loading` (default true); `preserve-width="false"` lets it resize. A long label is clipped with an ellipsis instead of growing the button.
 * @attr {boolean} disabled - Remove from the tab order and block activation.
 * @attr {boolean} soft-disabled - Remain focusable but block activation.
 * @attr {string} href - Render a link instead of a button.
 * @attr {string} target - Link target context.
 * @attr {string} rel - Link relationship.
 * @attr {string} download - Suggested download name.
 * @attr {WarButtonType} type - Native form action.
 * @attr {string} form - ID of the associated form.
 * @attr {string} name - Submitter name.
 * @attr {string} value - Submitter value.
 * @attr {boolean} pressed - Toggle state: `true` or `false` exposes `aria-pressed`; omitted keeps a plain button (set by WarButtonGroup in selection modes).
 * @attr {string} description - Extra accessible description of the button (`aria-description`). Not applied in link mode.
 * @slot - Visible label or icon.
 * @slot start - Leading content.
 * @slot end - Trailing content.
 * @fires {CustomEvent<{type:string}>} war-click - Cancelable event before activation.
 * @csspart base - Native control.
 * @csspart label - Label wrapper.
 * @csspart start - Leading content wrapper.
 * @csspart end - Trailing content wrapper.
 * @csspart spinner - Loading indicator.
 * @cssprop --war-button-background - Custom background.
 * @cssprop --war-button-foreground - Custom foreground.
 * @cssprop --war-button-border - Custom border color.
 * @cssprop --war-button-radius - Corner radius of the control (set by WarButtonGroup to join buttons).
 * @cssprop --war-button-label-min-size - Minimum inline size of the label.
 * @cssprop --war-button-label-overflow - Overflow of the label (for example `hidden` to truncate).
 * @cssprop --war-button-label-text-overflow - Text overflow of the label (for example `ellipsis`).
 * @cssprop --war-button-label-white-space - White space of the label (for example `nowrap`).
 */
export class WarButton extends WarElement {
  static readonly formAssociated = true;
  static development = false;
  static override properties = {
    variant: { reflect: true },
    size: { reflect: true },
    tone: { reflect: true },
    appearance: { reflect: true },
    fullWidth: { type: Boolean, attribute: 'full-width', reflect: true },
    iconOnly: { type: Boolean, attribute: 'icon-only', reflect: true },
    loading: { type: Boolean, reflect: true },
    labelWhileLoading: { attribute: 'label-while-loading' },
    loadingText: { attribute: 'loading-text' },
    preserveWidth: {
      attribute: 'preserve-width',
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: unknown) => (value ? '' : 'false'),
      },
    },
    lockedWidth: { state: true },
    disabled: { type: Boolean, reflect: true },
    softDisabled: { type: Boolean, attribute: 'soft-disabled', reflect: true },
    label: { reflect: true },
    href: { reflect: true },
    target: { reflect: true },
    rel: { reflect: true },
    download: { reflect: true },
    type: { reflect: true },
    name: { reflect: true },
    value: { reflect: true },
    pressed: {
      converter: {
        fromAttribute: (value: string | null) =>
          value === null ? undefined : value !== 'false',
      },
    },
    description: { reflect: true },
    disabledByForm: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        display: inline-block;
        --war-button-fill: var(--war-color-primary);
        --war-button-text: var(--war-color-on-primary);
        --war-button-stroke: var(--war-color-primary);
      }
      :host([full-width]) {
        display: block;
      }
      [part='base'] {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--war-space-xs);
        min-block-size: var(--war-control-block-size);
        padding-inline: var(--war-control-padding-inline);
        border: var(--war-border-width) solid
          var(--war-button-border, var(--war-button-stroke));
        border-radius: var(--war-button-radius, var(--war-radius-md));
        background: var(--war-button-background, var(--war-button-fill));
        color: var(--war-button-foreground, var(--war-button-text));
        font: inherit;
        font-weight: var(--war-font-weight-semibold);
        text-decoration: none;
        cursor: pointer;
      }
      [part='start'],
      [part='end'] {
        display: contents;
      }
      [part='label'] {
        min-inline-size: var(--war-button-label-min-size, auto);
        overflow: var(--war-button-label-overflow, visible);
        text-overflow: var(--war-button-label-text-overflow, clip);
        white-space: var(--war-button-label-white-space, inherit);
      }
      :host([icon-only]) [part='base'] {
        min-inline-size: var(--war-control-block-size);
        padding-inline: var(--war-space-xs);
      }
      :host([full-width]) [part='base'] {
        inline-size: 100%;
      }
      :host([size='sm']) [part='base'] {
        font-size: var(--war-font-size-sm);
      }
      :host([size='lg']) [part='base'] {
        font-size: var(--war-font-size-lg);
        min-block-size: calc(
          var(--war-control-block-size) + var(--war-space-sm)
        );
      }
      :host([variant='secondary']) {
        --war-button-fill: var(--war-color-secondary);
        --war-button-text: var(--war-color-on-secondary);
        --war-button-stroke: var(--war-color-secondary);
      }
      :host([variant='danger']) {
        --war-button-fill: var(--war-color-danger);
        --war-button-text: var(--war-color-on-danger);
        --war-button-stroke: var(--war-color-danger);
      }
      :host([variant='tertiary']),
      :host([variant='ghost']),
      :host([variant='link']) {
        --war-button-fill: var(--war-color-surface);
        --war-button-text: var(--war-color-primary);
      }
      :host([variant='ghost']),
      :host([variant='link']) {
        --war-button-stroke: var(--war-color-surface);
      }
      :host([variant='link']) [part='base'] {
        text-decoration: underline;
      }
      ${toneStyles('button')}
      [part='base'][aria-disabled='true'] {
        background-color: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      [part='base'][aria-busy='true'] {
        cursor: progress;
      }
      [part='spinner'] {
        inline-size: var(--war-space-lg);
        block-size: var(--war-space-lg);
        border: var(--war-border-width) solid currentColor;
        border-inline-end-style: dotted;
        border-radius: var(--war-radius-lg);
        animation: spin var(--war-duration-slow) linear infinite;
      }
      [part='base'][data-locked] {
        box-sizing: border-box;
      }
      [part='base'][data-locked] [part='label'] {
        min-inline-size: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      [part='label'][data-hidden] {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        white-space: nowrap;
        clip-path: inset(50%);
      }
      @keyframes spin {
        to {
          transform: rotate(1turn);
        }
      }
    `,
  ];

  declare variant: 'primary' | 'secondary' | 'tertiary' | 'danger' | 'ghost' | 'link';
  declare size: WarButtonSize;
  declare tone: WarTone | undefined;
  declare appearance: WarAppearance | undefined;
  declare fullWidth: boolean;
  declare iconOnly: boolean;
  declare label: string;
  declare loading: boolean;
  declare labelWhileLoading: string | undefined;
  declare loadingText: string | undefined;
  declare preserveWidth: boolean;
  declare private lockedWidth: number | undefined;
  declare disabled: boolean;
  declare softDisabled: boolean;
  declare href: string | undefined;
  declare target: string | undefined;
  declare rel: string | undefined;
  declare download: string | undefined;
  declare type: 'button' | 'submit' | 'reset';
  declare name: string;
  declare value: string;
  declare pressed: boolean | undefined;
  declare description: string | undefined;
  declare private disabledByForm: boolean;
  private readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;

  constructor() {
    super();
    this.variant = 'primary';
    this.size = 'md';
    this.fullWidth = false;
    this.iconOnly = false;
    this.label = '';
    this.loading = false;
    this.preserveWidth = true;
    this.disabled = false;
    this.softDisabled = false;
    this.type = 'button';
    this.name = '';
    this.value = '';
    this.disabledByForm = false;
  }

  get form(): HTMLFormElement | null {
    if (this.internals) return this.internals.form;
    const id = this.getAttribute('form');
    const owner = id
      ? this.ownerDocument.getElementById(id)
      : this.closest('form');
    return owner instanceof HTMLFormElement ? owner : null;
  }

  formDisabledCallback(disabled: boolean): void {
    this.disabledByForm = disabled;
  }

  override click(): void {
    this.renderRoot.querySelector<HTMLElement>('[part=base]')?.click();
  }

  private get loadingMode(): 'keep' | 'hide' | 'replace' {
    return this.loading
      ? enumOr(this.labelWhileLoading, LOADING_LABELS, 'keep')
      : 'keep';
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (
      changed.has('loading') ||
      changed.has('preserveWidth')
    ) {
      if (!this.loading || !this.preserveWidth) this.lockedWidth = undefined;
      else if (this.lockedWidth === undefined && this.hasUpdated) {
        const width = this.renderRoot
          .querySelector('[part=base]')
          ?.getBoundingClientRect().width;
        if (width) this.lockedWidth = width;
      }
    }
    if (changed.has('size')) this.size = enumOr(this.size, BUTTON_SIZES, 'md');
    if (changed.has('tone') && this.tone !== undefined) {
      this.tone = enumOr(this.tone, WAR_TONES, undefined);
    }
    if (changed.has('appearance') && this.appearance !== undefined) {
      this.appearance = enumOr(this.appearance, WAR_APPEARANCES, undefined);
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (
      this.iconOnly &&
      !this.label.trim() &&
      (changed.has('iconOnly') || changed.has('label'))
    ) {
      devWarn(
        'war-button',
        'requires a label when icon-only is set.',
        WarButton.development || isDevMode(),
      );
    }
  }

  private get hardDisabled(): boolean {
    return this.disabled || this.disabledByForm;
  }

  private get blocked(): boolean {
    return this.hardDisabled || this.softDisabled || this.loading;
  }

  private readonly handleClick = (event: MouseEvent): void => {
    if (this.blocked) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (!this.emit('click', { type: this.type }, { cancelable: true })) {
      event.preventDefault();
      return;
    }
    if (this.href !== undefined) return;
    const form = this.form;
    if (!form) return;
    if (this.type === 'reset') form.reset();
    if (this.type !== 'submit') return;

    const submitter = this.ownerDocument.createElement('button');
    submitter.hidden = true;
    submitter.type = 'submit';
    submitter.name = this.name;
    submitter.value = this.value;
    form.append(submitter);
    try {
      form.requestSubmit(submitter);
    } finally {
      submitter.remove();
    }
  };

  override render() {
    const mode = this.loadingMode;
    const replaced = mode === 'replace' && (this.loadingText ?? '') !== '';
    const label =
      this.label.trim() ||
      (mode === 'hide' ? this.textContent?.trim() : '') ||
      undefined;
    const locked = this.lockedWidth;
    const lockStyle = locked ? `inline-size: ${locked}px` : undefined;
    const contents = html`
      ${this.loading ? html`<span part="spinner" aria-hidden="true"></span>` : nothing}
      <span part="start"><slot name="start"></slot></span>
      <span part="label" ?data-hidden=${mode === 'hide'}
        >${replaced ? this.loadingText : html`<slot></slot>`}</span
      >
      <span part="end"><slot name="end"></slot></span>
    `;
    if (this.href !== undefined) {
      return html`<a
        part="base"
        href=${ifDefined(this.hardDisabled ? undefined : this.href)}
        target=${ifDefined(this.target)}
        rel=${ifDefined(this.rel ?? (this.target === '_blank' ? 'noopener' : undefined))}
        download=${ifDefined(this.download)}
        role=${ifDefined(this.hardDisabled ? 'link' : undefined)}
        tabindex=${ifDefined(this.hardDisabled ? -1 : undefined)}
        aria-busy=${String(this.loading)}
        aria-disabled=${String(this.blocked)}
        aria-label=${ifDefined(label)}
        style=${ifDefined(lockStyle)}
        ?data-locked=${locked !== undefined}
        @click=${this.handleClick}
        >${contents}</a
      >`;
    }
    return html`<button
      part="base"
      type="button"
      ?disabled=${this.hardDisabled}
      aria-busy=${String(this.loading)}
      aria-disabled=${String(this.blocked)}
      aria-pressed=${ifDefined(
        this.pressed === undefined ? undefined : String(this.pressed),
      )}
      aria-description=${ifDefined(this.description?.trim() || undefined)}
      aria-label=${ifDefined(label)}
      style=${ifDefined(lockStyle)}
      ?data-locked=${locked !== undefined}
      @click=${this.handleClick}
    >
      ${contents}
    </button>`;
  }
}

defineWarElement('button', WarButton);
