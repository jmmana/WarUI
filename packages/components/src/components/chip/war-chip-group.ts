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
import { enumOr } from '../../base/variants.js';
import type { WarChip } from './war-chip.js';

const SELECTION_MODES = ['none', 'single', 'multiple'] as const;
const MAX_SKELETONS = 24;

export type WarChipGroupSelectionMode = (typeof SELECTION_MODES)[number];

let groupId = 0;

function toCount(value: unknown, fallback: number, max = Infinity): number {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.min(Math.floor(n), max) : fallback;
}

/**
 * Lays out `war-chip` children and manages their selection.
 * @tag war-chip-group
 * @attr {string} label - Visible label; it names the group for assistive technology.
 * @attr {boolean} label-hidden - Hide the label visually; it still names the group.
 * @attr {WarChipGroupSelectionMode} selection-mode - `none | single | multiple`; invalid values fall back to `none`.
 * @attr {string} value - Comma separated values of the selected chips. Unknown values are ignored.
 * @attr {boolean} required - In `single` mode the selected chip cannot be deselected by the user.
 * @attr {number} max-selected - Largest number of selected chips in `multiple` mode; invalid or 0 means no limit.
 * @attr {boolean} disabled - Disable every chip of the group.
 * @attr {boolean} readonly - Keep chips focusable but block selection and removal.
 * @attr {boolean} scrollable - Single line that scrolls horizontally, with fades and arrow buttons.
 * @attr {number} max-visible - Show only the first N chips and a `+N` button that expands the rest; invalid or 0 means no limit.
 * @attr {boolean} expanded - Show every chip even when `max-visible` is set.
 * @attr {string} more-label - Accessible name prefix of the `+N` button (default `Show more`).
 * @attr {string} less-label - Text of the button that collapses the group again (default `Show less`).
 * @attr {boolean} loading - Show skeleton chips instead of the children and mark the group busy.
 * @attr {number} loading-count - Number of skeleton chips (default 3, at most 24).
 * @attr {string} loading-label - Screen-reader text while loading (default `Loading`).
 * @attr {string} scroll-start-label - Accessible name of the scroll-to-start arrow (default `Scroll back`).
 * @attr {string} scroll-end-label - Accessible name of the scroll-to-end arrow (default `Scroll forward`).
 * @slot - `war-chip` elements, in the order they are shown.
 * @fires {CustomEvent<{value:string[],mode:string}>} war-selection-change - The selection of the group changed through user input.
 * @fires {CustomEvent<{expanded:boolean}>} war-expand - The +N button expanded or collapsed the group.
 * @csspart base - Container of label and chips.
 * @csspart label - Visible label.
 * @csspart chips - Row of chips.
 * @csspart more - The `+N` / `Show less` button.
 * @csspart scroll-start - Arrow towards the start of a scrollable group.
 * @csspart scroll-end - Arrow towards the end of a scrollable group.
 * @csspart skeleton - Skeleton chip shown while loading.
 * @cssprop --war-chip-group-gap - Space between chips (default `--war-space-sm`).
 */
export class WarChipGroup extends WarElement {
  static development = false;
  static override properties = {
    label: { reflect: true },
    labelHidden: { type: Boolean, attribute: 'label-hidden', reflect: true },
    selectionMode: { attribute: 'selection-mode', reflect: true },
    value: {
      converter: {
        fromAttribute: (text: string | null): string[] =>
          text ? text.split(',').filter(Boolean) : [],
      },
    },
    required: { type: Boolean, reflect: true },
    maxSelected: { type: Number, attribute: 'max-selected', reflect: true },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    scrollable: { type: Boolean, reflect: true },
    maxVisible: { type: Number, attribute: 'max-visible', reflect: true },
    expanded: { type: Boolean, reflect: true },
    moreLabel: { attribute: 'more-label' },
    lessLabel: { attribute: 'less-label' },
    loading: { type: Boolean, reflect: true },
    loadingCount: { type: Number, attribute: 'loading-count', reflect: true },
    loadingLabel: { attribute: 'loading-label' },
    scrollStartLabel: { attribute: 'scroll-start-label' },
    scrollEndLabel: { attribute: 'scroll-end-label' },
    chipCount: { state: true },
    canScrollStart: { state: true },
    canScrollEnd: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    reducedMotion,
    css`
      :host {
        display: block;
        position: relative;
        --war-chip-group-gap: var(--war-space-sm);
      }
      :host([hidden]) {
        display: none;
      }
      [part='base'] {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-xs);
        min-inline-size: 0;
      }
      [part='label'] {
        font-size: var(--war-font-size-sm);
        font-weight: var(--war-font-weight-semibold);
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
      .viewport {
        position: relative;
        min-inline-size: 0;
      }
      [part='chips'] {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-chip-group-gap);
        min-inline-size: 0;
      }
      :host([scrollable]) [part='chips'] {
        flex-wrap: nowrap;
        overflow-x: auto;
        overscroll-behavior-inline: contain;
        touch-action: pan-x;
        scrollbar-width: none;
        padding-block: var(--war-space-xs);
        padding-inline: var(--war-space-xs);
      }
      :host([scrollable]) [part='chips']::-webkit-scrollbar {
        display: none;
      }
      :host([scrollable]) ::slotted(*) {
        flex: none;
      }
      ::slotted([data-war-overflow]) {
        display: none !important;
      }
      :host([loading]) [part='chips'] ::slotted(*) {
        display: none !important;
      }
      [part='more'],
      [part='scroll-start'],
      [part='scroll-end'] {
        flex: none;
        min-block-size: var(--war-control-block-size);
        min-inline-size: var(--war-control-block-size);
        padding-inline: var(--war-space-sm);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-lg);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font: inherit;
        font-size: var(--war-font-size-sm);
        cursor: pointer;
      }
      [part='more']:hover,
      [part='scroll-start']:hover,
      [part='scroll-end']:hover {
        background: color-mix(
          in srgb,
          currentColor 12%,
          var(--war-color-surface)
        );
      }
      [part='scroll-start'],
      [part='scroll-end'] {
        position: absolute;
        inset-block: 0;
        margin-block: auto;
        z-index: 1;
        padding-inline: 0;
      }
      [part='scroll-start'] {
        inset-inline-start: 0;
      }
      [part='scroll-end'] {
        inset-inline-end: 0;
      }
      [part='scroll-start'] span,
      [part='scroll-end'] span {
        display: inline-block;
      }
      :host(:dir(rtl)) [part='scroll-start'] span,
      :host(:dir(rtl)) [part='scroll-end'] span {
        transform: scaleX(-1);
      }
      .fade {
        position: absolute;
        inset-block: 0;
        inline-size: var(--war-space-xl, var(--war-space-lg));
        pointer-events: none;
      }
      .fade[data-edge='start'] {
        inset-inline-start: 0;
        background: linear-gradient(
          to right,
          var(--war-color-surface),
          transparent
        );
      }
      .fade[data-edge='end'] {
        inset-inline-end: 0;
        background: linear-gradient(
          to left,
          var(--war-color-surface),
          transparent
        );
      }
      :host(:dir(rtl)) .fade[data-edge='start'] {
        background: linear-gradient(
          to left,
          var(--war-color-surface),
          transparent
        );
      }
      :host(:dir(rtl)) .fade[data-edge='end'] {
        background: linear-gradient(
          to right,
          var(--war-color-surface),
          transparent
        );
      }
      [part='skeleton'] {
        display: inline-block;
        inline-size: calc(var(--war-control-block-size) * 2.5);
        block-size: var(--war-control-block-size);
        border-radius: calc(var(--war-radius-lg) * 100);
        background: var(
          --war-color-neutral-container,
          var(--war-color-surface)
        );
        animation: war-chip-group-pulse 1.2s ease-in-out infinite;
      }
      @keyframes war-chip-group-pulse {
        50% {
          opacity: 0.5;
        }
      }
      @media (forced-colors: active) {
        [part='skeleton'] {
          border: var(--war-border-width) solid GrayText;
        }
        [part='more'],
        [part='scroll-start'],
        [part='scroll-end'] {
          border-color: ButtonText;
        }
      }
      @media print {
        [part='scroll-start'],
        [part='scroll-end'],
        .fade {
          display: none;
        }
        :host([scrollable]) [part='chips'] {
          flex-wrap: wrap;
          overflow: visible;
        }
      }
    `,
  ];

  declare label: string;
  declare labelHidden: boolean;
  declare selectionMode: WarChipGroupSelectionMode;
  declare value: string[];
  declare required: boolean;
  declare maxSelected: number;
  declare disabled: boolean;
  declare readonly: boolean;
  declare scrollable: boolean;
  declare maxVisible: number;
  declare expanded: boolean;
  declare moreLabel: string;
  declare lessLabel: string;
  declare loading: boolean;
  declare loadingCount: number;
  declare loadingLabel: string;
  declare scrollStartLabel: string;
  declare scrollEndLabel: string;
  declare private chipCount: number;
  declare private canScrollStart: boolean;
  declare private canScrollEnd: boolean;

  private readonly labelId = `war-chip-group-${++groupId}`;
  private resizeObserver: ResizeObserver | undefined;

  constructor() {
    super();
    this.label = '';
    this.labelHidden = false;
    this.selectionMode = 'none';
    this.value = [];
    this.required = false;
    this.maxSelected = 0;
    this.disabled = false;
    this.readonly = false;
    this.scrollable = false;
    this.maxVisible = 0;
    this.expanded = false;
    this.moreLabel = 'Show more';
    this.lessLabel = 'Show less';
    this.loading = false;
    this.loadingCount = 3;
    this.loadingLabel = 'Loading';
    this.scrollStartLabel = 'Scroll back';
    this.scrollEndLabel = 'Scroll forward';
    this.chipCount = 0;
    this.canScrollStart = false;
    this.canScrollEnd = false;
  }

  /** The chips of the group, in document order. */
  get chips(): WarChip[] {
    return [...this.children].filter(
      (child): child is WarChip => child.localName === 'war-chip',
    );
  }

  /** Number of chips hidden by `max-visible` (0 when expanded or unlimited). */
  get hiddenCount(): number {
    const limit = this.limit;
    return limit > 0 && !this.expanded
      ? Math.max(0, this.chipCount - limit)
      : 0;
  }

  private get limit(): number {
    return toCount(this.maxVisible, 0);
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('war-change', this.handleChipChange);
    this.addEventListener('keydown', this.handleKeydown);
    this.disposables.add(() =>
      this.removeEventListener('keydown', this.handleKeydown),
    );
    this.disposables.add(() =>
      this.removeEventListener('war-change', this.handleChipChange),
    );
    this.disposables.add(() => {
      this.resizeObserver?.disconnect();
      this.resizeObserver = undefined;
    });
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (!this.hasUpdated && this.value.length === 0) this.adoptPreset();
    if (changed.has('selectionMode'))
      this.selectionMode = enumOr(this.selectionMode, SELECTION_MODES, 'none');
    if (changed.has('value')) {
      this.value = Array.isArray(this.value)
        ? this.value.filter((item): item is string => typeof item === 'string')
        : [];
    }
    if (changed.has('maxSelected'))
      this.maxSelected = toCount(this.maxSelected, 0);
    if (changed.has('maxVisible'))
      this.maxVisible = toCount(this.maxVisible, 0);
    if (changed.has('loadingCount'))
      this.loadingCount = toCount(this.loadingCount, 3, MAX_SKELETONS);
    if (changed.has('selectionMode') || changed.has('value'))
      this.value = this.normalise(this.value);
  }

  protected override updated(changed: PropertyValues<this>): void {
    this.syncChips();
    if (
      changed.has('selectionMode') &&
      this.selectionMode !== 'none' &&
      !this.label.trim() &&
      !this.hasAttribute('aria-label') &&
      !this.hasAttribute('aria-labelledby')
    ) {
      devWarn(
        'war-chip-group',
        'a selectable chip group needs a label as its accessible name.',
        WarChipGroup.development || isDevMode(),
      );
    }
    if (this.scrollable) this.observeScroller();
    else {
      this.resizeObserver?.disconnect();
      this.resizeObserver = undefined;
    }
  }

  /** Applies the mode and the limit to a list of values. */
  private normalise(values: readonly string[]): string[] {
    if (this.selectionMode === 'none') return [];
    const unique = [...new Set(values)];
    if (this.selectionMode === 'single') return unique.slice(0, 1);
    return this.maxSelected > 0 ? unique.slice(0, this.maxSelected) : unique;
  }

  /** Pushes group state (selection, disabled, read-only, overflow) into the chips. */
  private syncChips(): void {
    const chips = this.chips;
    const known = new Set(chips.map((chip) => chip.resolvedValue));
    const selected = new Set(this.value.filter((item) => known.has(item)));
    const limit = this.limit;
    chips.forEach((chip, index) => {
      chip.groupSelectable = this.selectionMode !== 'none';
      chip.groupDisabled = this.disabled;
      chip.groupReadonly = this.readonly;
      if (this.selectionMode !== 'none')
        chip.selected = selected.has(chip.resolvedValue);
      chip.toggleAttribute(
        'data-war-overflow',
        limit > 0 && !this.expanded && index >= limit,
      );
    });
    if (this.chipCount !== chips.length) this.chipCount = chips.length;
  }

  /** Adopts chips that were marked `selected` in markup as the value. */
  private adoptPreset(): void {
    const preset = this.chips
      .filter((chip) => chip.selected)
      .map((chip) => chip.resolvedValue);
    if (preset.length > 0) this.value = this.normalise(preset);
  }

  private readonly handleSlotChange = (): void => {
    if (this.value.length === 0) this.adoptPreset();
    this.syncChips();
    this.measure();
  };

  /**
   * Arrow keys move focus between chips along the reading direction of the
   * focused chip: in right-to-left text ArrowLeft goes to the next chip.
   */
  private readonly handleKeydown = (event: KeyboardEvent): void => {
    const { key } = event;
    if (
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)
    )
      return;
    const source = event.target;
    if (
      !(source instanceof HTMLElement) ||
      source.localName !== 'war-chip' ||
      source.parentElement !== this
    )
      return;
    const chips = this.chips.filter(
      (chip) =>
        !chip.hasAttribute('data-war-overflow') && chip.focusableControl,
    );
    const index = chips.indexOf(source as WarChip);
    if (index < 0) return;
    let next: number;
    if (key === 'Home') next = 0;
    else if (key === 'End') next = chips.length - 1;
    else {
      const forward =
        (key === 'ArrowRight') ===
        ((source as WarChip).resolvedDirection === 'ltr');
      next = index + (forward ? 1 : -1);
    }
    const target = chips[next];
    if (!target || target === source) return;
    event.preventDefault();
    target.focusableControl?.focus();
  };

  private readonly handleChipChange = (event: Event): void => {
    const chip = event.target;
    if (!(chip instanceof HTMLElement) || chip.parentElement !== this) return;
    if (chip.localName !== 'war-chip') return;
    const { selected, value } = (
      event as CustomEvent<{
        selected: boolean;
        value: string;
      }>
    ).detail;
    const mode = this.selectionMode;
    if (mode === 'none' || this.disabled || this.readonly) {
      event.preventDefault();
      return;
    }
    let next: string[];
    if (mode === 'single') {
      if (!selected && this.required) {
        event.preventDefault();
        return;
      }
      next = selected ? [value] : [];
    } else if (selected) {
      if (this.maxSelected > 0 && this.value.length >= this.maxSelected) {
        event.preventDefault();
        return;
      }
      next = [...this.value, value];
    } else {
      next = this.value.filter((item) => item !== value);
    }
    this.value = this.normalise(next);
    this.emit('selection-change', { value: [...this.value], mode });
  };

  /** Clears the selection programmatically, whatever `required` says. */
  reset(): void {
    this.value = [];
  }

  private toggleExpanded(): void {
    this.expanded = !this.expanded;
    this.emit('expand', { expanded: this.expanded });
  }

  private get scroller(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('[part="chips"]');
  }

  private observeScroller(): void {
    const scroller = this.scroller;
    if (
      !scroller ||
      this.resizeObserver ||
      typeof ResizeObserver === 'undefined'
    )
      return;
    this.resizeObserver = new ResizeObserver(() => this.measure());
    this.resizeObserver.observe(scroller);
  }

  /** Recomputes which scroll arrows are needed. */
  private measure(): void {
    const scroller = this.scroller;
    if (!this.scrollable || !scroller) {
      this.canScrollStart = false;
      this.canScrollEnd = false;
      return;
    }
    const offset = Math.abs(scroller.scrollLeft);
    this.canScrollStart = offset > 1;
    this.canScrollEnd =
      offset + scroller.clientWidth < scroller.scrollWidth - 1;
  }

  private scrollByPage(towardsEnd: boolean): void {
    const scroller = this.scroller;
    if (!scroller) return;
    const sign = (towardsEnd ? 1 : -1) * (this.direction === 'rtl' ? -1 : 1);
    const left = sign * Math.max(scroller.clientWidth * 0.8, 1);
    if (typeof scroller.scrollBy === 'function')
      scroller.scrollBy({ left, behavior: 'smooth' });
    else scroller.scrollLeft += left;
  }

  override render() {
    const hidden = this.hiddenCount;
    const limit = this.limit;
    const skeletons = this.loading ? this.loadingCount : 0;
    return html`<div part="base" aria-busy=${this.loading ? 'true' : 'false'}>
      ${
        this.label
          ? html`<span
              part="label"
              id=${this.labelId}
              class=${this.labelHidden ? 'sr-only' : ''}
              >${this.label}</span
            >`
          : nothing
      }
      <div
        class="viewport"
        role="group"
        aria-labelledby=${ifDefined(this.label ? this.labelId : undefined)}
      >
        ${
          this.scrollable && this.canScrollStart
            ? html`<span class="fade" data-edge="start"></span
                ><button
                  part="scroll-start"
                  type="button"
                  aria-label=${this.scrollStartLabel}
                  @click=${() => this.scrollByPage(false)}
                >
                  <span aria-hidden="true">‹</span>
                </button>`
            : nothing
        }
        <div part="chips" @scroll=${() => this.measure()}>
          ${
            skeletons > 0
              ? Array.from(
                  { length: skeletons },
                  () => html`<span part="skeleton" aria-hidden="true"></span>`,
                )
              : nothing
          }
          <slot @slotchange=${this.handleSlotChange}></slot>
          ${
            !this.loading && limit > 0 && this.chipCount > limit
              ? html`<button
                  part="more"
                  type="button"
                  aria-expanded=${this.expanded ? 'true' : 'false'}
                  aria-label=${this.expanded ? this.lessLabel : `${this.moreLabel} (${hidden})`}
                  @click=${() => this.toggleExpanded()}
                >
                  ${this.expanded ? this.lessLabel : `+${hidden}`}
                </button>`
              : nothing
          }
        </div>
        ${
          this.scrollable && this.canScrollEnd
            ? html`<span class="fade" data-edge="end"></span
                ><button
                  part="scroll-end"
                  type="button"
                  aria-label=${this.scrollEndLabel}
                  @click=${() => this.scrollByPage(true)}
                >
                  <span aria-hidden="true">›</span>
                </button>`
            : nothing
        }
      </div>
      ${
        this.loading
          ? html`<span class="sr-only" role="status"
              >${this.loadingLabel}</span
            >`
          : nothing
      }
    </div>`;
  }
}

defineWarElement('chip-group', WarChipGroup);
