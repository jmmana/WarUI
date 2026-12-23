import type { CopyButtonHost } from './copy-button-host.js';
import {
  type WarCopyKeyboardAlternative,
  buildKeyboardAlternatives,
  resolveIdListText,
  resolveItemPosition,
  computeTextAlternative,
  type WarCopyItemState,
  type WarCopyA11ySnapshot,
  computeChangeSummary,
} from './copy-a11y.js';
import { previewText } from './copy-feedback.js';
import { isThenable, CopyFailure } from './copy-button-constants.js';
import { getElement, getValues } from './copy-read-source.js';
import { getReasonText } from './copy-manual-fallback.js';
import { isSensitive } from './copy-start.js';

/** Computes keyboardAlternatives for WarCopyButton. */
export function getKeyboardAlternatives(
  host: CopyButtonHost,
): readonly WarCopyKeyboardAlternative[] {
  return buildKeyboardAlternatives(
    {
      hasTooltip: Boolean(host.tooltip.trim() || host.iconOnly),
      hasManualPrompt: !host.noManualFallback,
      hasReveal: Boolean(host.overlay || host.revealOnHover),
    },
    (key, values) => host.i18n.message(key, values),
  );
}
/** Executes visibleSlottedText for WarCopyButton. */
export function getVisibleSlottedText(host: CopyButtonHost): string {
  return [...host.childNodes]
    .filter(
      (node) =>
        (node instanceof Element && !node.hasAttribute('slot')) ||
        (node.nodeType === 3 && node.textContent?.trim()),
    )
    .map((node) => node.textContent?.trim() ?? '')
    .filter(Boolean)
    .join(' ');
}
/** Executes hasVisibleContent for WarCopyButton. */
export function hasVisibleContent(host: CopyButtonHost): boolean {
  const slotted = [...host.childNodes].filter(
    (node) =>
      (node instanceof Element && !node.hasAttribute('slot')) ||
      (node.nodeType === 3 && node.textContent?.trim()),
  );
  return slotted.length
    ? slotted.some((node) => node.textContent?.trim())
    : !host.iconOnly;
}
/** Executes resolveComputedLabel for WarCopyButton. */
export function resolveComputedLabel(
  host: CopyButtonHost,
  defaultText: string,
): { ariaLabel: string | undefined; accessibleName: string } {
  const labelledBy = resolveIdListText(
    host.getRootNode(),
    host.ownerDocument,
    host.getAttribute('aria-labelledby'),
  );
  if (labelledBy) {
    return { ariaLabel: labelledBy, accessibleName: labelledBy };
  }
  const hostAriaLabel = host.getAttribute('aria-label')?.trim() ?? '';
  if (hostAriaLabel) {
    return { ariaLabel: hostAriaLabel, accessibleName: hostAriaLabel };
  }
  const visibleText = hasVisibleContent(host);
  if (host.iconOnly || !visibleText) {
    const name = host.label.trim() || defaultText;
    return { ariaLabel: name, accessibleName: name };
  }
  const accessibleName =
    getVisibleSlottedText(host) || host.label.trim() || defaultText;
  return { ariaLabel: undefined, accessibleName };
}
/** Computes accessibleName for WarCopyButton. */
export function getAccessibleName(host: CopyButtonHost): string {
  return resolveComputedLabel(host, host.i18n.message('copy')).accessibleName;
}
/** Executes previewSourceText for WarCopyButton. */
export function getPreviewSourceText(host: CopyButtonHost): string {
  if (host.format === 'image') return '';
  if (host.value) return host.value;
  if (host.url) return host.url;
  if (host.values?.length) return getValues(host);
  if (host.html) return host.html;
  if (host.for) {
    try {
      const el = host.resolve(host.for);
      return getElement(host, el, false, false);
    } catch {
      return '';
    }
  }
  return '';
}
/** Executes describe for WarCopyButton. */
export function getDescribe(host: CopyButtonHost): string {
  const { position, size } = resolveItemPosition(
    host.getAttribute('aria-posinset'),
    host.getAttribute('aria-setsize'),
    host.itemPosition,
    host.itemCount,
  );
  const sensitive = isSensitive(host);
  const raw = sensitive ? '' : getPreviewSourceText(host);
  return computeTextAlternative(
    {
      name: host.accessibleName,
      valuePreview: previewText(raw, 80, false),
      sensitive,
      format: host.format,
      state: host.current,
      blocked: host.blocked,
      loading: host.loading || host.working,
      reasonText: getReasonText(host),
      count: host.count,
      showCount: host.showCount,
      position,
      size,
    },
    (key, values) => host.i18n.message(key, values),
  );
}
/** Executes getItemState for WarCopyButton. */
export function getItemState(host: CopyButtonHost): WarCopyItemState {
  const { position, size } = resolveItemPosition(
    host.getAttribute('aria-posinset'),
    host.getAttribute('aria-setsize'),
    host.itemPosition,
    host.itemCount,
  );
  const role = host.itemRole ?? (host.getAttribute('role')?.trim() || 'button');
  return {
    name: host.accessibleName,
    value: isSensitive(host) ? '' : getPreviewSourceText(host),
    state: host.current,
    disabled: host.blocked,
    busy: host.loading || host.working,
    position,
    size,
    role,
  };
}
/** Creates a snapshot of the accessibility state. */
export function createA11ySnapshot(host: CopyButtonHost): WarCopyA11ySnapshot {
  const valueText = isSensitive(host) ? '' : getPreviewSourceText(host);
  return {
    name: host.accessibleName,
    valueText,
    valueLength: valueText.length,
    state: host.current,
    disabled: host.blocked,
    loading: host.loading || host.working,
    count: host.count,
  };
}
/** Computes changeSummary for WarCopyButton. */
export function updateSummary(host: CopyButtonHost): string {
  return host.lastChangeSummary;
}
/** Executes describeChanges for WarCopyButton. */
export function getDescribeChanges(host: CopyButtonHost): string {
  const now = createA11ySnapshot(host);
  const before = host.a11yBaseline ?? now;
  host.a11yBaseline = now;
  const summary = computeChangeSummary(
    before,
    now,
    isSensitive(host),
    (key, values) => host.i18n.message(key, values),
  );
  host.lastChangeSummary = summary;
  host.emit('copy-button-change-summary', { summary });
  host.announce(summary, 'summary');
  return summary;
}
/** Announces a message to assistive technology. */
export function emitAnnouncement(
  host: CopyButtonHost,
  message: string,
  key = message,
): void {
  if (host.announceLevel === 'off' || !message) return;
  host.pendingAnnouncements.set(key, message);
  clearTimeout(host.burstTimer);
  host.burstTimer = setTimeout(() => {
    const joined = [...host.pendingAnnouncements.values()].join('. ');
    host.pendingAnnouncements.clear();
    if (joined) host.say(joined);
  }, 120);
}
/** Computes blocked for WarCopyButton. */
export function getBlocked(host: CopyButtonHost): boolean {
  return host.disabled || host.softDisabled || host.loading || host.isEmpty;
}
/** Executes checkEmpty for WarCopyButton. */
export function isEmpty(host: CopyButtonHost): void {
  let isEmpty = false;
  if (host.disableWhenEmpty && host.format !== 'image') {
    if (!host.getValue && !host.copySelection) {
      try {
        const { raw } = host.read();
        isEmpty = !isThenable(raw) && !raw.trim() && !host.allowEmpty;
      } catch (error) {
        isEmpty =
          error instanceof CopyFailure && error.reason === 'missing-target';
      }
    }
  } else if (host.disableWhenEmpty) {
    isEmpty = !host.image;
  }
  host.isEmpty = isEmpty;
  if (isEmpty !== host.lastEmpty) {
    host.lastEmpty = isEmpty;
    host.emit('copy-empty-change', { empty: isEmpty });
  }
}
