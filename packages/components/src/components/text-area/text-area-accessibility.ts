import {
  resolveElementTextByIds,
  resolveComputedAccessibleName,
  buildTextAreaDescription,
  type WarTextAreaKeyBinding,
  buildKeymap,
  normalizeMotionMode,
} from './text-area-a11y-helpers.js';
import {
  normalizeCountMode,
  countText,
  countLines,
  getNormalizedResize,
} from './text-area-helpers.js';
import { WarUITestMode } from '../../base/dev-warn.js';
import { resolveEffectiveBoxConfig } from './text-area-layout-sizing.js';
import { getMessage } from './text-area-i18n-messages.js';
import { computeValidationState } from './text-area-validation-state.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Get slotted text for the text area. */
export function getSlottedText(host: WarTextAreaHost, name: string): string {
  const parts: string[] = [];
  for (const child of Array.from(host.children)) {
    if (child.getAttribute('slot') === name) {
      const txt = child.textContent?.trim();
      if (txt) parts.push(txt);
    }
  }
  return parts.join(' ').trim();
}

/** Has tooltip content for the text area. @exception default-path */
export function hasTooltipContent(host: WarTextAreaHost): boolean {
  return (
    Boolean(host.tooltip.trim()) ||
    host.hasTooltipSlot ||
    handleSlotHasLightChild(host, 'tooltip')
  );
}

/** Computed accessible name from `aria-labelledby`, `label` (prop or slot), `aria-label`, or `title`. */
export function getAccessibleName(host: WarTextAreaHost): string {
  const labelledbyText = resolveElementTextByIds(
    host.getRootNode(),
    host.ariaLabelledby,
    host.ownerDocument,
  );
  const labelText = host.label.trim() || getSlottedText(host, 'label');
  return resolveComputedAccessibleName({
    label: labelText,
    ariaLabel: host.ariaLabel,
    ariaLabelledbyText: labelledbyText,
    title: host.getAttribute('title'),
    fallback: getMessage(host, 'textAreaField'),
  });
}

/** Computed accessible description summarising purpose, text, limits, and validation state. */
export function getAccessibleDescription(host: WarTextAreaHost): string {
  const mode = normalizeCountMode(host.countMode);
  const snapshot = computeValidationState(host);
  const externalDesc = resolveElementTextByIds(
    host.getRootNode(),
    host.ariaDescribedby,
    host.ownerDocument,
  );
  return buildTextAreaDescription({
    name: host.accessibleName,
    value: host.value,
    charCount: countText(host.value, mode),
    lineCount: countLines(host.value),
    minLength: host.minLength,
    maxLength: host.maxLength,
    softLimit: host.softLimit,
    hardLimit: host.hardLimit,
    maxLines: host.maxLines,
    maxLineLength: host.maxLineLength,
    required: host.required,
    disabled: host.isEffectivelyDisabled,
    readOnly: host.readOnly,
    error: snapshot.visibleErrors[0] ?? '',
    warning: snapshot.warnings[0] ?? '',
    success: !snapshot.visibleErrors.length ? host.success.trim() : '',
    hint: host.hint.trim(),
    externalDescription: externalDesc,
  });
}

/** Complete keyboard binding map for the current configuration. */
export function getKeymap(
  host: WarTextAreaHost,
): readonly WarTextAreaKeyBinding[] {
  const box = resolveEffectiveBoxConfig(host);
  return buildKeymap({
    historyEnabled: host.historyLimit > 0,
    findEnabled: host.findEnabled,
    shortcutsEnabled: host.shortcuts,
    tabBehavior: box.tabBehavior,
    sendMode: box.sendMode,
    resizeEnabled: getNormalizedResize(host.resize) !== 'none',
    emojiPicker: host.emojiPicker,
    snippetsEnabled: host.snippets.length > 0,
    fullscreenEnabled: host.fullscreen,
    hasTooltip: Boolean(host.tooltip.trim()),
    inlineEditing: host.pattern === 'inline' && host.editing,
  });
}

/** Formatted help text listing every active keyboard binding. */
export function getKeyHelp(host: WarTextAreaHost): string {
  return host.keymap
    .map(
      (entry) =>
        `${entry.keys.join(' / ')}: ${entry.action} — ${entry.description}`,
    )
    .join('. ');
}

/** True when animations and transitions are disabled by `motion="reduce"`, test mode, or OS preference. @exception default-path */
export function isMotionReduced(host: WarTextAreaHost): boolean {
  if (WarUITestMode.instantTransitions) return true;
  const mode = normalizeMotionMode(host.motion);
  if (mode === 'reduce') return true;
  if (mode === 'full') return false;
  return host.isSystemReducedMotion || handleCheckSystemReducedMotion(host);
}

/** Get shadow active element for the text area. @exception default-path */
export function getShadowActiveElement(host: WarTextAreaHost): Element | null {
  if (!host.hasUpdated || !host.isConnected) return null;
  try {
    return host.shadowRoot?.activeElement ?? null;
  } catch {
    return null;
  }
}

/** Resolved accessible name for the text area. */
export function getAccessibleNameForTextArea(host: WarTextAreaHost): string {
  return host.accessibleName;
}

/** Check system reduced motion for the text area. @exception default-path */
export function handleCheckSystemReducedMotion(host: WarTextAreaHost): boolean {
  const win = host.ownerDocument.defaultView;
  return (
    typeof win?.matchMedia === 'function' &&
    win.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Slot has light child for the text area. @exception default-path */
export function handleSlotHasLightChild(
  host: WarTextAreaHost,
  name: string,
): boolean {
  for (const child of Array.from(host.children)) {
    if (child.getAttribute('slot') === name) return true;
  }
  return false;
}

/** Handle slot change for the text area. */
export function handleSlotChange(
  host: WarTextAreaHost,
  slotName:
    | 'prefix'
    | 'suffix'
    | 'actions'
    | 'header'
    | 'footer'
    | 'label'
    | 'tooltip'
    | 'empty',
  event: Event,
): void {
  const slot = event.target as HTMLSlotElement;
  const hasContent = slot
    .assignedNodes({ flatten: true })
    .some(
      (node) =>
        node.nodeType === Node.ELEMENT_NODE ||
        (node.nodeType === Node.TEXT_NODE && Boolean(node.textContent?.trim())),
    );
  if (slotName === 'prefix') host.hasPrefixSlot = hasContent;
  else if (slotName === 'suffix') host.hasSuffixSlot = hasContent;
  else if (slotName === 'actions') host.hasActionsSlot = hasContent;
  else if (slotName === 'header') host.hasHeaderSlot = hasContent;
  else if (slotName === 'footer') host.hasFooterSlot = hasContent;
  else if (slotName === 'label') host.hasLabelSlot = hasContent;
  else if (slotName === 'tooltip') host.hasTooltipSlot = hasContent;
  else host.hasEmptySlot = hasContent;
}
