import type { CopyButtonHost } from './copy-button-host.js';
import type { NormalizedCopyItem } from './copy-security.js';
import type { PropertyValues } from 'lit';
import {
  flipPlacement,
  type WarCopyTooltipPlacement,
  oppositePlacement,
} from './copy-layout.js';
import type { WarCopyButton } from './war-copy-button.js';
import { getActiveClock } from './copy-diagnostics-control.js';
import { syncObservers } from './copy-feature-diagnostics.js';
import { handleFeedbackExpire, applyFeedbackClear, syncThemeAndDensity, syncCustomSheet, syncStates } from './copy-feedback-state.js';
import { syncReveal, syncAdornment } from './copy-tooltip-adornment.js';
import { getVisibleSlottedText, createA11ySnapshot } from './copy-accessibility-announce.js';
import { syncShortcut, emitInteraction } from './copy-shortcut-clear.js';
import { applyCopyStart } from './copy-start.js';
import { handleSuccess } from './copy-outcome.js';

/** Handles handleItemClick callback for WarCopyButton. */
export function handleItemClick(
  host: CopyButtonHost,
  entry: NormalizedCopyItem,
  event: MouseEvent,
): void {
  if (host.blocked || entry.item.disabled) {
    event.preventDefault();
    event.stopImmediatePropagation();
    emitInteraction(host, {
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
  void applyCopyStart(host, {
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
  if (changed.has('overlay') || changed.has('revealOnHover')) syncReveal(host);
  if (changed.has('adornment') || changed.has('for')) syncAdornment(host);
  if (changed.has('shortcut')) syncShortcut(host);
  if (changed.has('theme') || changed.has('density'))
    syncThemeAndDensity(host);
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
  host.perfTracker.endRender(getActiveClock(host).now(), host.renderBudget);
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
      getVisibleSlottedText(host) ||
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
  host.a11yBaseline ??= createA11ySnapshot(host);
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
    syncCustomSheet(host);
  }
  if (changed.has('resizeMode') ||
    changed.has('lazyParts') ||
    changed.has('sharedObservers'))
    syncObservers(host);
  syncStates(host);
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
  handleFeedbackExpire(host);
  host.renderRoot.querySelector<HTMLElement>('[part=base]')?.focus();
}
/** Handles handleManualCopy callback for WarCopyButton. */
export function handleManualCopy(host: CopyButtonHost): void {
  const manual = host.manualDetail;
  if (!manual) return;
  const field =
    host.renderRoot.querySelector<HTMLTextAreaElement>('[part=manual]');
  const hadFocus = host.shadowRoot?.activeElement === field;
  applyFeedbackClear(host);
  host.manualDetail = undefined;
  host.safeEmit('copy-success', manual.detail);
  handleSuccess(host, manual.detail, manual.source, manual.realText);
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
    return host.invalidContent.trim() || host.t('copyButtonDataInvalid');
  }
  if (ds === 'empty' && host.emptyMessage.trim()) {
    return host.emptyMessage.trim();
  }
  if (ds === 'partial') {
    return host.t('copyButtonDataPartial');
  }
  return '';
}
