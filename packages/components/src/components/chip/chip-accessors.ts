import { type Message } from '@warlockcode/warui-core';

import { type WarChipColorAnalysis } from './chip-color.js';

import type { WarChipKeyBinding, WarChipState } from './chip-types.js';

import { getWarChipHost } from './chip-host.js';
import {
  getChipOwnLocale,
  getChipDirection,
  getChipFormattedDate,
} from './chip-locale.js';

import { formatChipChanges } from './chip-report.js';
import {
  getChipFocusTarget,
  getChipStates,
  isChipSelectable,
  isChipDisabled,
  isChipInvalid,
  getChipFocusableControl,
  getChipFirstFocusable,
} from './chip-state.js';
import {
  getChipAccessibleName,
  getChipAccessibleDescription,
  formatChipDescription,
  getChipKeymap,
  getChipKeyHelp,
  getChipKeyboardAlternatives,
  getChipItemState,
  isChipMotionReduced,
} from './chip-a11y.js';
import { emitChipAnnouncement } from './chip-announce.js';

import { WarChipFields } from './chip-fields.js';

/** Adds the state, accessibility and announcement API of the chip. */
export abstract class WarChipAccessors extends WarChipFields {
  /** Adds message overrides to this chip only. */
  setMessages(catalog: Readonly<Record<string, Message>>): void {
    this.messages = { ...this.messages, ...catalog };
  }

  /** The locale in use: `locale` when valid, else the `lang` of the chip or the page. */
  get effectiveLocale(): string {
    return getChipOwnLocale(getWarChipHost(this)) ?? this.i18n.locale;
  }

  /**
   * The writing direction in use: the `dir` attribute (`auto` follows the
   * label), else the direction of `locale` when set, else the inherited one.
   */
  get resolvedDirection(): 'ltr' | 'rtl' {
    return getChipDirection(getWarChipHost(this));
  }

  /** Formatted date string derived from `date`, `dateFormat`, `calendar`, and `timeZone`. */
  get formattedDate(): string | undefined {
    return getChipFormattedDate(getWarChipHost(this));
  }

  /** True when the chip has a focusable control (disabled chips and plain labels have none). */
  get focusable(): boolean {
    return getChipFocusTarget(getWarChipHost(this)) !== null;
  }

  /** The styling states that currently apply, in a stable order. */
  get states(): WarChipState[] {
    return getChipStates(getWarChipHost(this));
  }

  /** True when the chip toggles `selected` on activation. */
  get isSelectable(): boolean {
    return isChipSelectable(getWarChipHost(this));
  }

  /** True when the chip or its group is disabled. */
  get isDisabled(): boolean {
    return isChipDisabled(getWarChipHost(this));
  }

  /** True when the chip or its group is read-only. */
  get isReadonly(): boolean {
    return this.readonly || this.groupReadonly;
  }

  /** The value exposed in events: `value`, or the label when empty. */
  get resolvedValue(): string {
    return this.value || this.label;
  }

  /** True when `invalid` is set or the value does not match `pattern`. */
  get isInvalid(): boolean {
    return isChipInvalid(getWarChipHost(this));
  }

  /** The focusable native control; null for static or disabled chips. */
  get focusableControl(): HTMLElement | null {
    return getChipFocusableControl(getWarChipHost(this));
  }

  override click(): void {
    this.renderRoot.querySelector<HTMLElement>('[part=control]')?.click();
  }

  /** Focuses the chip's first operable element: the control, else the remove button. Disabled chips ignore it. */
  override focus(options?: FocusOptions): void {
    getChipFirstFocusable(getWarChipHost(this))?.focus(options);
  }

  /** The accessible name: `aria-labelledby`, `aria-label`, `label`, status, then text content. */
  get accessibleName(): string {
    return getChipAccessibleName(getWarChipHost(this));
  }

  /** Short description linked by `aria-describedby`: purpose, actions and referenced text. */
  get accessibleDescription(): string {
    return getChipAccessibleDescription(getWarChipHost(this));
  }

  /**
   * Full text form of the chip: kind, name, state and keys. It always matches
   * the visual state because it is built from the same properties.
   */
  describe(): string {
    return formatChipDescription(getWarChipHost(this));
  }

  /** The keys that apply to this chip in its current state (see `CHIP_KEYMAP`). */
  get keymap(): readonly WarChipKeyBinding[] {
    return getChipKeymap(getWarChipHost(this));
  }

  /** Help text listing every key, for help screens and descriptions. */
  get keyHelp(): string {
    return getChipKeyHelp(getWarChipHost(this));
  }

  /** Every pointer-only action with the keys that replace it. */
  get keyboardAlternatives(): readonly {
    pointerAction: string;
    keys: readonly string[];
    label: string;
  }[] {
    return getChipKeyboardAlternatives(getWarChipHost(this));
  }

  /** Name, value, position and state of the chip, as exposed to assistive technology. */
  get itemState(): {
    name: string;
    value: string;
    position: number | undefined;
    size: number | undefined;
    role: string;
    selected: boolean;
    disabled: boolean;
    readonly: boolean;
  } {
    return getChipItemState(getWarChipHost(this));
  }

  /** True when animations are off: `animated="false"`, `motion="reduce"`, test instantTransitions, or `auto` with the system preference. */
  get isMotionReduced(): boolean {
    return isChipMotionReduced(getWarChipHost(this));
  }

  /**
   * Queues a message for the shared polite live region. Messages sent within
   * 150 ms are grouped into one. Does nothing when `announce-level` is `off`.
   */
  announce(message: string): void {
    emitChipAnnouncement(getWarChipHost(this), message);
  }

  /**
   * Words for what changed since the last call (or since the chip first
   * rendered), for users who cannot see the change. Also stored in
   * `changeSummary` and announced politely unless `announce-level` is `off`
   * or `options.announce` is false.
   */
  describeChanges(options: { announce?: boolean } = {}): string {
    return formatChipChanges(getWarChipHost(this), options);
  }

  /** Contrast analysis of the current custom `color`, or `undefined` when unset or invalid. */
  get colorContrast(): WarChipColorAnalysis | undefined {
    return this.resolvedColor;
  }

  /** True when the chip shows a remove button and reacts to the remove keys. */
  get canRemove(): boolean {
    return this.variant === 'input' || this.removable;
  }
}
