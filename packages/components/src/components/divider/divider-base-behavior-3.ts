import { describeChanges } from './divider-announce.js';
import { getDividerHost } from './divider-host.js';
import { showTooltip, hideTooltip, onDocumentKey, onKeydown, onFocusIn, onFocusOut, toggle, triggerAction, syncState, onTooltip, onSlot, onToggle, activate } from './divider-interaction.js';
import { neighbourEmpty, evaluateEmpty, syncEmptyRule, willUpdate, updated } from './divider-lifecycle.js';
import { type PropertyValues } from 'lit';
import { stopObserving } from './divider-diagnostics.js';
import { lineStyles, render, renderDivider, renderStatus, renderDescription } from './divider-render.js';
import { DividerBaseBehavior2 } from './divider-base-behavior-2.js';
import { WarDivider } from './war-divider.js';

/** Behavior group 3 of the divider. */
export class DividerBaseBehavior3 extends DividerBaseBehavior2 {
  /**
   * Describes in words what changed since the previous call (or since the first
   * render), announces it politely and stores it in `changeSummary`.
   */
  describeChanges(): string { return describeChanges(getDividerHost(this)); }

  /** Moves focus to the first control; a plain separator has none and is left alone. */
  override focus(options?: FocusOptions): void {
    const target = this.shadowRoot?.querySelector<HTMLElement>(
      'button.toggle, button.action',
    );
    if (target) target.focus(options);
    else super.focus(options);
  }

  protected restoreFocus(): void {
    const target = this.shadowRoot?.querySelector<HTMLElement>(
      'button.toggle, button.action',
    );
    if (target) {
      target.focus();
      return;
    }
    if (!this.hasAttribute('tabindex')) {
      this.setAttribute('tabindex', '-1');
      this.addEventListener('blur', () => this.removeAttribute('tabindex'), {
        once: true,
      });
    }
    super.focus();
  }

  /** Shows the tooltip details when there are any. */
  showTooltip(): void { showTooltip(getDividerHost(this)); }

  /** Hides the tooltip details. */
  hideTooltip(): void { hideTooltip(getDividerHost(this)); }

  protected onDocumentKey = (event: KeyboardEvent): void => onDocumentKey(getDividerHost(this), event);

  protected onKeydown = (event: KeyboardEvent): void => onKeydown(getDividerHost(this), event);

  protected onPointerEnter = (): void => this.showTooltip();

  protected onPointerLeave = (): void => this.hideTooltip();

  protected onFocusIn = (): void => onFocusIn(getDividerHost(this));

  protected onFocusOut = (event: FocusEvent): void => onFocusOut(getDividerHost(this), event);

  protected neighbourEmpty(node: Element | null): boolean { return neighbourEmpty(getDividerHost(this), node); }

  protected evaluateEmpty = (): void => evaluateEmpty(getDividerHost(this));

  protected syncEmptyRule(): void { syncEmptyRule(getDividerHost(this)); }

  /** Toggles the collapsible state, or sets it when `force` is given. Returns the new state. */
  toggle(force?: boolean): boolean { return toggle(getDividerHost(this), force); }

  /** Activates the action as a click on the action button would. */
  triggerAction(): void { triggerAction(getDividerHost(this)); }

  protected syncState(): void { syncState(getDividerHost(this)); }

  protected onTooltip = (event: Event): void => onTooltip(getDividerHost(this), event);

  protected onSlot = (): void => onSlot(getDividerHost(this));

  protected onToggle = (): void => onToggle(getDividerHost(this));

  protected activate = (): void => activate(getDividerHost(this));

  protected override willUpdate(changed: PropertyValues<WarDivider>): void { willUpdate(getDividerHost(this), changed); }

  /** Hides a menu divider that directly follows another unlabelled menu divider (empty group). */
  protected syncRedundant(): void {
    const previous = this.previousElementSibling;
    const redundant =
      getDividerHost(this).resolvedContext === 'menu' &&
      !getDividerHost(this).labelled &&
      previous instanceof WarDivider &&
      previous.resolvedContext === 'menu' &&
      !previous.labelled &&
      !previous.hasAttribute('data-hidden');
    this.toggleAttribute('data-redundant', redundant);
  }

  protected override updated(changed: PropertyValues<WarDivider>): void { updated(getDividerHost(this), changed); }

  protected stopObserving(): void { stopObserving(getDividerHost(this)); }

  protected get lineStyles(): Record<string, string> { return lineStyles(getDividerHost(this)); }

  protected override render() { return render(getDividerHost(this)); }

  protected renderDivider() { return renderDivider(getDividerHost(this)); }

  /** Designed states: error, loading, empty, invalid, partial and summarised data. */
  protected renderStatus() { return renderStatus(getDividerHost(this)); }

  protected renderDescription() { return renderDescription(getDividerHost(this)); }
}
