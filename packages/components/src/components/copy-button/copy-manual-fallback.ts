import type { CopyButtonHost } from './copy-button-host.js';
import type { NormalizedCopyItem } from './copy-security.js';
import type { PropertyValues } from 'lit';
import {
  flipPlacement,
  type WarCopyTooltipPlacement,
  oppositePlacement,
} from './copy-layout.js';
import type { WarCopyButton } from './war-copy-button.js';

/** Handles handleItemClick callback for WarCopyButton. */
export function handleItemClick(
  host: CopyButtonHost,
  entry: NormalizedCopyItem,
  event: MouseEvent,
): void {
  if (host.blocked || entry.item.disabled) {
    event.preventDefault();
    event.stopImmediatePropagation();
    host.emitInteraction({
      action: 'disabled-attempt',
      result: 'blocked',
      reason: 'disabled',
      itemId: entry.item.id ?? entry.key,
      trigger: 'click',
    });
    return;
  }
  host.userInitiated = true;
  host.nextTrigger = 'click';
  void host.startCopy({
    item: entry.item,
    key: entry.key,
    index: entry.index,
  });
}
/** Executes hasSlotContent for WarCopyButton. */
export function hasSlotContent(host: CopyButtonHost, name: string): boolean {
  return [...host.children].some(
    (child) => child.getAttribute('slot') === name,
  );
}
/** Executes updated for WarCopyButton. */
export function updated(host: CopyButtonHost, changed: PropertyValues): void {
  if (changed.has('overlay') || changed.has('revealOnHover')) host.syncReveal();
  if (changed.has('adornment') || changed.has('for')) host.syncAdornment();
  if (changed.has('shortcut')) host.syncShortcut();
  if (changed.has('theme') || changed.has('density'))
    host.syncThemeAndDensity();
  computeHadBaseline(changed, host);
  if (changed.has('confirmOpen') && host.confirmOpen) {
    // Focus cancel by default so accidental double-Enter never copies sensitive data
    const cancelBtn = host.renderRoot.querySelector<HTMLButtonElement>(
      '[part=confirm-cancel]',
    );
    cancelBtn?.focus();
  }
  if (host.pendingFocus && host.isConnected) {
    const opts = host.pendingFocus;
    host.pendingFocus = undefined;
    host.focus(opts);
  }
  host.perfTracker.endRender(host.activeClock.now(), host.renderBudget);
}
/** Computes had baseline for updated. */
function computeHadBaseline(changed: PropertyValues, host: CopyButtonHost) {
  computePop(changed, host);
  if (changed.has('manualText') && host.manualText) {
    const field = host.renderRoot.querySelector<HTMLTextAreaElement>('[part=manual]');
    if (host.promptFocus) field?.focus();
    field?.select();
    host.hadManualFocus =
      host.shadowRoot?.activeElement === field || host.promptFocus;
  } else if (changed.has('manualText') &&
    !host.manualText &&
    host.hadManualFocus) {
    host.hadManualFocus = false;
    if (!host.disabled) {
      host.renderRoot.querySelector<HTMLElement>('[part=base]')?.focus();
    }
  }
  if ((host.constructor as typeof WarCopyButton).development) {
    const hasLabel = Boolean(
      host.label.trim() ||
      host.visibleSlottedText() ||
      host.getAttribute('aria-label')?.trim() ||
      host.getAttribute('aria-labelledby')?.trim()
    );
    if (!hasLabel && !host.warnedMissingLabel) {
      host.warnedMissingLabel = true;
      console.warn(
        'war-copy-button: a copy button without visible text needs a label.'
      );
    } else if (hasLabel) {
      host.warnedMissingLabel = false;
    }
  }
  const hadBaseline = host.a11yBaseline !== undefined;
  host.a11yBaseline ??= host.takeSnapshot();
  if (hadBaseline &&
    host.announceLevel === 'verbose' &&
    (changed.has('value') || changed.has('label') || changed.has('disabled'))) {
    host.announce(host.describe(), 'state');
  }
}

/** Computes pop for updated. */
function computePop(changed: PropertyValues, host: CopyButtonHost) {
  if (changed.has('brand') ||
    changed.has('palette') ||
    changed.has('customPalette') ||
    changed.has('fontScale') ||
    changed.has('tokens') ||
    changed.has('nonce')) {
    host.syncCustomSheet();
  }
  if (changed.has('resizeMode') ||
    changed.has('lazyParts') ||
    changed.has('sharedObservers'))
    host.syncObservers();
  host.syncStates();
  host.toggleAttribute(
    'data-revealed',
    host.parentActive ||
    host.state !== 'idle' ||
    !!host.manualText ||
    host.confirmOpen
  );
  host.toggleAttribute(
    'data-compact',
    host.compactLayout || host.resizeMode === 'compact'
  );
  if (host.animateUpdates) host.removeAttribute('data-animate');
  else host.setAttribute('data-animate', 'off');
  const pop = host.renderRoot.querySelector<HTMLElement>('.pop');
  if (!pop) {
    if (host.flipped) host.flipped = false;
  } else if (!host.flipped) {
    host.perfTracker.recordLayoutRead();
    const rect = pop.getBoundingClientRect();
    const side = flipPlacement(
      host.tooltipPlacement,
      rect,
      { width: window.innerWidth, height: window.innerHeight },
      host.resolvedDirection === 'rtl'
    );
    if (side !== host.tooltipPlacement) host.flipped = true;
  }
}

/** Handles handleManualKey callback for WarCopyButton. */
export function handleManualKey(
  host: CopyButtonHost,
  event: KeyboardEvent,
): void {
  if (event.key !== 'Escape') return;
  event.stopPropagation();
  host.expireFeedback();
  host.renderRoot.querySelector<HTMLElement>('[part=base]')?.focus();
}
/** Handles handleManualCopy callback for WarCopyButton. */
export function handleManualCopy(host: CopyButtonHost): void {
  const manual = host.manualDetail;
  if (!manual) return;
  const field =
    host.renderRoot.querySelector<HTMLTextAreaElement>('[part=manual]');
  const hadFocus = host.shadowRoot?.activeElement === field;
  host.clearFeedback();
  host.manualDetail = undefined;
  host.safeEmit('copy-success', manual.detail);
  host.succeed(manual.detail, manual.source, manual.realText);
  if (hadFocus)
    void host.updateComplete.then(() =>
      host.renderRoot.querySelector<HTMLElement>('[part=base]')?.focus(),
    );
}
/** Computes reasonText for WarCopyButton. */
export function getReasonText(host: CopyButtonHost): string {
  if (host.isEmpty) return host.disabledReason.trim() || host.t('copyEmpty');
  return host.disabled || host.softDisabled ? host.disabledReason.trim() : '';
}
/** Computes side for WarCopyButton. */
export function getSide(host: CopyButtonHost): WarCopyTooltipPlacement {
  return host.flipped
    ? oppositePlacement(host.tooltipPlacement)
    : host.tooltipPlacement;
}
/** Executes testId for WarCopyButton. */
export function getTestId(host: CopyButtonHost, part: string): string | undefined {
  return host.testHooks ? `copy-button-${part}` : undefined;
}
/** Computes stateMessage for WarCopyButton. */
export function getStateMessage(host: CopyButtonHost): string {
  const ds = host.dataState;
  if (ds === 'invalid') {
    return host.invalidContent.trim() || 'Invalid value — fix before copying';
  }
  if (ds === 'empty' && host.emptyMessage.trim()) {
    return host.emptyMessage.trim();
  }
  if (ds === 'partial') {
    return 'Partial data loaded';
  }
  return '';
}
