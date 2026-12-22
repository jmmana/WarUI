import { onIconButtonMessages } from './icon-button-i18n.js';
import { prefersReducedMotion, watchWidth, watchVisibility, hardDisabled, nativeBase, storage, saveToggle, restoreToggle, watchResponsive, busy } from './icon-button-state.js';
import { getIconButtonHost } from './icon-button-host.js';
import { type PropertyValues, type TemplateResult } from 'lit';
import { willUpdate, firstUpdated, updated, trackChanges } from './icon-button-lifecycle.js';
import { say, describe, describeChanges, warnWithoutLabel, rtl, mirrored } from './icon-button-locale.js';
import { effectiveSpec, effectiveFilled, refreshIcon, viewOf, spriteHref, fail, syncSlotted, adoptCss, handleIconError, handleImageError } from './icon-button-icon.js';
import { type WarIconLookup } from './icon-registry.js';
import { type IconView, type WarIconErrorReason } from './icon-button-types.js';
import { focus, click, handleClick, cancelConfirm, timer, perform, runAction, failAction, flash } from './icon-button-interaction.js';
import { applyBehaviour, shortcutHost, syncShortcut } from './icon-button-behaviour.js';
import type * as Shortcut from './features/shortcut.js';
import { renderGlyph, renderIcon, renderOverlays, render } from './icon-button-render.js';
import { IconButtonStateBase } from './icon-button-base-state.js';
import type { WarIconButton } from './war-icon-button.js';

/** Holds the lifecycle, update, interaction and render methods of the icon button. */
export class IconButtonLifecycleBase extends IconButtonStateBase {
  /** Custom element connect callback. @exception default-path */
  override connectedCallback(): void {
    super.connectedCallback();
    this.watchWidth();
    this.watchVisibility();
    this.wireBehaviour();
    this.restoreToggle();
    this.watchResponsive();
    getIconButtonHost(this).stopMessages?.();
    getIconButtonHost(this).stopMessages = onIconButtonMessages(() => this.requestUpdate());
    getIconButtonHost(this).slotWatch?.disconnect();
    if (typeof MutationObserver !== 'undefined') {
      const watcher = new MutationObserver(() => this.requestUpdate());
      getIconButtonHost(this).slotWatch = watcher;
      watcher.observe(this, { childList: true });
    }
  }

  override disconnectedCallback(): void {
    getIconButtonHost(this).stopMessages?.();
    getIconButtonHost(this).slotWatch?.disconnect();
    this.stopResponsive?.();
    this.stopResponsive = undefined;
    super.disconnectedCallback();
  }

  protected prefersReducedMotion(): boolean { return prefersReducedMotion(getIconButtonHost(this)); }

  /** Watch width. @exception default-path */
  protected watchWidth(): void { watchWidth(getIconButtonHost(this)); }

  /** Watch visibility. @exception default-path */
  protected watchVisibility(): void { watchVisibility(getIconButtonHost(this)); }

  /** Lit pre-update callback. @exception default-path */
  protected override willUpdate(changed: PropertyValues<WarIconButton>): void { willUpdate(getIconButtonHost(this), changed); }

  /** Lit first-update callback. @exception default-path */
  protected override firstUpdated(): void { firstUpdated(getIconButtonHost(this)); }

  /** Lit post-update callback. @exception default-path */
  protected override updated(changed: PropertyValues<WarIconButton>): void { updated(getIconButtonHost(this), changed); }

  /** Records what changed (for `describeChanges`) and announces it in verbose mode, merging bursts into one message. @exception default-path */
  protected trackChanges(changed: PropertyValues<WarIconButton>): void { trackChanges(getIconButtonHost(this), changed); }

  /** Queues a polite message; a burst within 150 ms is spoken once. */
  protected say(text: string): void { say(getIconButtonHost(this), text); }

  /** The state of the button as readable text: label, pressed or busy state, reason, position and tooltip. */
  describe(): string { return describe(getIconButtonHost(this)); }

  /** Summary of what changed since the last request, for users who cannot see the transition. */
  describeChanges(): string { return describeChanges(getIconButtonHost(this)); }

  /** Warn without label. @exception default-path */
  protected warnWithoutLabel(): void { warnWithoutLabel(getIconButtonHost(this)); }

  /** Effective spec. @exception default-path */
  protected get effectiveSpec(): string { return effectiveSpec(getIconButtonHost(this)); }

  /** Effective filled. @exception default-path */
  protected get effectiveFilled(): boolean { return effectiveFilled(getIconButtonHost(this)); }

  /** Refresh icon. @exception default-path */
  protected refreshIcon(): void { refreshIcon(getIconButtonHost(this)); }

  protected viewOf(lookup: WarIconLookup, spec: string): IconView { return viewOf(getIconButtonHost(this), lookup, spec); }

  protected spriteHref(href: string, id: string): string | undefined { return spriteHref(getIconButtonHost(this), href, id); }

  protected fail(reason: WarIconErrorReason, icon: string): IconView { return fail(getIconButtonHost(this), reason, icon); }

  /** Sync slotted. @exception default-path */
  protected syncSlotted(): void { syncSlotted(getIconButtonHost(this)); }

  /** Rtl. @exception default-path */
  protected get rtl(): boolean { return rtl(getIconButtonHost(this)); }

  /** Mirrored. @exception default-path */
  protected get mirrored(): boolean { return mirrored(getIconButtonHost(this)); }

  /** Hard disabled. @exception default-path */
  protected get hardDisabled(): boolean { return hardDisabled(getIconButtonHost(this)); }

  protected get nativeBase(): HTMLElement | null { return nativeBase(getIconButtonHost(this)); }

  /** Focuses the inner control; before the first render the call is queued. */
  override focus(options?: FocusOptions): void { focus(getIconButtonHost(this), options); }

  /** Activates the button like a user click (ignored while disabled or busy); queued before the first render. */
  override click(): void { click(getIconButtonHost(this)); }

  protected storage(): Storage | undefined { return storage(getIconButtonHost(this)); }

  protected saveToggle(active: boolean): void { saveToggle(getIconButtonHost(this), active); }

  /** Restore toggle. @exception default-path */
  protected restoreToggle(): void { restoreToggle(getIconButtonHost(this)); }

  protected stopResponsive: (() => void) | undefined;

  /** Applies `responsive` rules such as "480:sm,320:hidden" (max viewport width : size or hidden). @exception default-path */
  protected watchResponsive(): void { watchResponsive(getIconButtonHost(this)); }

  /** Busy. @exception default-path */
  protected get busy(): boolean { return busy(getIconButtonHost(this)); }

  protected readonly handleClick = (event: MouseEvent): void => handleClick(getIconButtonHost(this), event);

  protected cancelConfirm(): void { cancelConfirm(getIconButtonHost(this)); }

  protected timer(name: string, run?: () => void, ms = 0): void { timer(getIconButtonHost(this), name, run, ms); }

  /** Runs the click effects once guards (disabled, busy, throttle, confirm, debounce) have passed. */
  protected perform(event?: MouseEvent): void { perform(getIconButtonHost(this), event); }

  protected runAction(): void { runAction(getIconButtonHost(this)); }

  protected failAction(error: unknown): void { failAction(getIconButtonHost(this), error); }

  /** Shows a check or cross in place of the icon for `feedback-duration` ms (default 1500). */
  flash(kind: 'success' | 'error'): void { flash(getIconButtonHost(this), kind); }

  /** Attaches the host-level listeners for long press, secondary actions, Escape and shortcuts. @exception default-path */
  protected wireBehaviour(): void { applyBehaviour(getIconButtonHost(this)); }

  protected get shortcutHost(): Shortcut.ShortcutHost { return shortcutHost(getIconButtonHost(this)); }

  /** Claims the shortcut and reports `icon-button-shortcut-conflict` when another button holds it. @exception default-path */
  protected syncShortcut(force = false): void { syncShortcut(getIconButtonHost(this), force); }

  /** Render glyph. @exception default-path */
  protected renderGlyph(): unknown { return renderGlyph(getIconButtonHost(this)); }

  protected adoptCss(owner: object, css: string | undefined): void { adoptCss(getIconButtonHost(this), owner, css); }

  protected readonly handleIconError = (): void => handleIconError(getIconButtonHost(this));

  protected readonly handleImageError = (): void => handleImageError(getIconButtonHost(this));

  /** Render icon. @exception default-path */
  protected renderIcon(): TemplateResult { return renderIcon(getIconButtonHost(this)); }

  /** Render overlays. @exception default-path */
  protected renderOverlays(badge: string, progress: number | undefined,): TemplateResult { return renderOverlays(getIconButtonHost(this), badge, progress); }

  override render() { return render(getIconButtonHost(this)); }
}
