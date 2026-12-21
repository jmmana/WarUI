import { pause, resume, getDataState, visibleItems, cleanItems } from './divider-data.js';
import { getDividerHost } from './divider-host.js';
import { exportState, observeContainer } from './divider-diagnostics.js';
import { getLimitInfo, resolvedContext, resolvedHideBelow, resolvedSelfAlign, resolvedVariant, hiddenByBreakpoint, limits, resolvedValue, matchesMin, rules, closeQueries, onViewport, syncQueries, applyOrientation, setValue, resizeHost, resolvedOrientation } from './divider-responsive.js';
import { type WarDividerContext, type WarDividerBreakpoint, type ResponsiveRule } from './divider-contexts.js';
import { type WarDividerSelfAlign, type WarDividerVariant, type Resize, type WarDividerOrientation, type WarDividerItem, type WarDividerAnnounceLevel, type WarDividerTextAlternative, type WarDividerKeyBinding, type WarDividerKeyboardAlternative } from './divider-types.js';
import { type PropertyValues } from 'lit';
import { contextDecorative, applyRole, syncScope, resolvedAnnounceLevel, resolvedTextAlternative, resolvedMotion, accessibleName, keymap, keymapHelp, keyboardAlternatives, describe, labelledByText, resolveName, syncSemantics } from './divider-semantics.js';
import { effectiveLocale, resolvedDirection, setMessages, formatMessage, pluralCategory, sortLabels, pseudoText } from './divider-locale.js';
import { type MessageValues } from '@warlockcode/warui-core';
import { convertUnit, abbreviateLabel, formatValue, needsTallLineHeight, labelText, labelled } from './divider-formatting.js';
import { snapshot, diff, summarise, announce } from './divider-announce.js';
import { DividerBaseBehavior1 } from './divider-base-behavior-1.js';
import type { WarDivider } from './war-divider.js';

/** Behavior group 2 of the divider. */
export class DividerBaseBehavior2 extends DividerBaseBehavior1 {
  /** Stop applying `updateItems()`. The latest items are kept and applied on `resume()`. */
  pause(): void { pause(getDividerHost(this)); }

  resume(): void { resume(getDividerHost(this)); }

  /** Export the state as text. The feature loads on first use and falls back to plain JSON if loading fails. */
  async exportState(format: 'json' | 'csv' = 'json'): Promise<string> { return exportState(getDividerHost(this), format); }

  protected observeContainer(): void { observeContainer(getDividerHost(this)); }

  /** Data state of `items`: loading, empty, invalid, partial or ready. */
  get dataState() { return getDataState(getDividerHost(this)); }

  /** What `max-points` and `sampling` leave out of the drawn list. */
  get limitInfo() { return getLimitInfo(getDividerHost(this)); }

  /** Resolved layout context, or undefined when `for` is unset or invalid. */
  get resolvedContext(): WarDividerContext | undefined { return resolvedContext(getDividerHost(this)); }

  /** Resolved breakpoint of `hide-below`, or undefined when invalid. */
  get resolvedHideBelow(): WarDividerBreakpoint | undefined { return resolvedHideBelow(getDividerHost(this)); }

  /** Resolved `self-align`, or undefined when invalid. */
  get resolvedSelfAlign(): WarDividerSelfAlign | undefined { return resolvedSelfAlign(getDividerHost(this)); }

  /** Resolved variant; invalid values fall back to `line`. */
  get resolvedVariant(): WarDividerVariant { return resolvedVariant(getDividerHost(this)); }

  /** Whether the divider is currently hidden by `hide-below`. */
  get hiddenByBreakpoint(): boolean { return hiddenByBreakpoint(getDividerHost(this)); }

  /** Resizable limits after validation. */
  get limits() { return limits(getDividerHost(this)); }

  /** Resizable value, clamped into the limits; defaults to the middle. */
  get resolvedValue(): number { return resolvedValue(getDividerHost(this)); }

  protected matchesMin(min: number): boolean { return matchesMin(getDividerHost(this), min); }

  protected rules(): ResponsiveRule[] { return rules(getDividerHost(this)); }

  protected closeQueries(): void { closeQueries(getDividerHost(this)); }

  protected onViewport = (): void => onViewport(getDividerHost(this));

  /** One media query per distinct minimum width, shared by hide-below and responsive. */
  protected syncQueries(): void { syncQueries(getDividerHost(this)); }

  protected applyOrientation(changed: PropertyValues<WarDivider>): void { applyOrientation(getDividerHost(this), changed); }

  /** True when the layout context makes the divider purely decorative (`for="table"`). */
  protected get contextDecorative(): boolean { return contextDecorative(getDividerHost(this)); }

  protected applyRole(): void { applyRole(getDividerHost(this)); }

  protected setValue(value: number): void { setValue(getDividerHost(this), value); }

  protected onResizeKey = (event: KeyboardEvent): void =>
    this.feature<Resize>('resize')?.onKey(this.resizeHost(), event);

  protected onPointerDown = (event: PointerEvent): void =>
    this.feature<Resize>('resize')?.onDown(this.resizeHost(), event);

  protected onPointerMove = (event: PointerEvent): void =>
    this.feature<Resize>('resize')?.onMove(this.resizeHost(), event);

  protected onPointerEnd = (event: PointerEvent): void =>
    this.feature<Resize>('resize')?.onEnd(this.resizeHost(), event);

  /** The members the resize feature reads and writes. */
  protected resizeHost(): Parameters<Resize["onKey"]>[0] { return resizeHost(getDividerHost(this)); }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    for (const dispose of this.disposables) dispose();
    this.disposables.clear();
  }

  /** Orientation after validation. */
  get resolvedOrientation(): WarDividerOrientation { return resolvedOrientation(getDividerHost(this)); }

  /** Effective canonical BCP 47 locale for this divider. */
  get effectiveLocale(): string { return effectiveLocale(getDividerHost(this)); }

  /** Writing direction after `dir`, label auto-detection, locale, and inheritance. */
  get resolvedDirection(): 'ltr' | 'rtl' { return resolvedDirection(getDividerHost(this)); }

  /** Registers locale messages. Invalid templates are returned by key. */
  setMessages(locale: string, messages: Readonly<Record<string, unknown>>,): Record<string, string[]> { return setMessages(getDividerHost(this), locale, messages); }

  /** Formats a built-in or custom plural/select message. */
  formatMessage(key: string, values?: MessageValues): string { return formatMessage(getDividerHost(this), key, values); }

  /** Locale plural category. */
  pluralCategory(count: number): Intl.LDMLPluralRule { return pluralCategory(getDividerHost(this), count); }

  /** Sorts labels using locale collation; empty values stay at the end. */
  sortLabels(labels: readonly (string | null | undefined)[]): string[] { return sortLabels(getDividerHost(this), labels); }

  /** Converts supported measurements for display without changing the source value. */
  protected convertUnit(value: number, unit: string, system: string | undefined,): { value: number; unit: string } { return convertUnit(getDividerHost(this), value, unit, system); }

  /** Locale-aware abbreviation using whole graphemes. */
  abbreviateLabel(value: string, max = 24): string { return abbreviateLabel(getDividerHost(this), value, max); }

  /** Formats a displayed value while leaving the underlying count untouched. */
  formatValue(value: number): string { return formatValue(getDividerHost(this), value); }

  protected get needsTallLineHeight(): boolean { return needsTallLineHeight(getDividerHost(this)); }

  protected pseudoText(value: string): string { return pseudoText(getDividerHost(this), value); }

  protected get labelText(): string { return labelText(getDividerHost(this)); }

  /** True when the divider shows any label content. */
  get labelled(): boolean { return labelled(getDividerHost(this)); }

  protected syncScope(name: string, value: string | undefined, allowed: readonly string[],): void { syncScope(getDividerHost(this), name, value, allowed); }

  /** Items that are rendered: hidden items are dropped. */
  protected get visibleItems(): WarDividerItem[] { return visibleItems(getDividerHost(this)); }

  /** Items that are well formed and not hidden; bad entries never throw. */
  protected get cleanItems(): WarDividerItem[] { return cleanItems(getDividerHost(this)); }

  /** Verbosity after validation. */
  get resolvedAnnounceLevel(): WarDividerAnnounceLevel { return resolvedAnnounceLevel(getDividerHost(this)); }

  /** Text alternative mode after validation. */
  get resolvedTextAlternative(): WarDividerTextAlternative { return resolvedTextAlternative(getDividerHost(this)); }

  /** Motion after resolving `auto` against the system preference: `reduce` or `full`. */
  get resolvedMotion(): 'reduce' | 'full' { return resolvedMotion(getDividerHost(this)); }

  /** Accessible name: `aria-labelledby`, then `aria-label`, then the label text. Empty when decorative. */
  get accessibleName(): string { return accessibleName(getDividerHost(this)); }

  /** Keys that apply to the controls currently rendered. */
  get keymap(): readonly WarDividerKeyBinding[] { return keymap(getDividerHost(this)); }

  /** The key map as help text, one line per key. */
  get keymapHelp(): string { return keymapHelp(getDividerHost(this)); }

  /** Each pointer-only behaviour and the path that works without a pointer. */
  get keyboardAlternatives(): readonly WarDividerKeyboardAlternative[] { return keyboardAlternatives(getDividerHost(this)); }

  /** Plain-text description of the line, label and spacing; always matches the visual state. */
  describe(): string { return describe(getDividerHost(this)); }

  protected labelledByText(): string { return labelledByText(getDividerHost(this)); }

  protected resolveName(): string { return resolveName(getDividerHost(this)); }

  protected syncSemantics(): void { syncSemantics(getDividerHost(this)); }

  protected snapshot(): Record<string, string> { return snapshot(getDividerHost(this)); }

  protected diff(before: Record<string, string>, after: Record<string, string>, skip: readonly string[] = [],): string[] { return diff(getDividerHost(this), before, after, skip); }

  protected summarise(changes: string[]): string { return summarise(getDividerHost(this), changes); }

  /**
   * Announces a message through the polite live region. Messages sent in a
   * short burst are grouped into one. Does nothing when `announce-level` is `off`.
   */
  announce(message: string): void { announce(getDividerHost(this), message); }
}
