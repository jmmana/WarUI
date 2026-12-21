import { nothing } from 'lit';
import { toPseudoLocale } from './button-group-i18n.js';
import { positionsFor } from './group-layout.js';
import { resolveExternalIds } from './button-group-a11y.js';
import type { ButtonGroupHost } from './button-group-host.js';
import { getWindowedButtons, getStateGuidance } from './button-group-metrics.js';
import { getVisibleButtons } from './button-group-layout-state.js';
import { getTrailing } from './button-group-overflow-fit.js';

/** Computes the values the group template reads from the host. */
export function createGroupRenderScope(host: ButtonGroupHost) {
  const allButtons = host.buttons();
  const { windowResult, visible, isEmpty, trailing, positions, showOverflow, hasHeader, hasLabel, hasCaption, gap, externalName, displayLabel, direction, locale, externalDesc, showTextAlt, textAlt, groupRole, separateTrigger, place, selecting, rawReason, reason, guidance, describedby, groupStyle } = computeWindowResult(host, allButtons);
  const isLoading =
    host.loading ||
    host.pending.size > 0 ||
    host.buttons().some((button) => button.hasAttribute('loading'));
  return { allButtons, windowResult, visible, isEmpty, trailing, positions, showOverflow, hasHeader, hasLabel, hasCaption, gap, externalName, displayLabel, direction, locale, externalDesc, showTextAlt, textAlt, groupRole, separateTrigger, place, selecting, rawReason, reason, guidance, describedby, groupStyle, isLoading };
}

/** Values the group template reads from the host. */
export type GroupRenderScope = ReturnType<typeof createGroupRenderScope>;

/** Computes window result for buildGroupRenderScope. */
function computeWindowResult(host: ButtonGroupHost, allButtons: HTMLElement[]) {
  const windowResult = getWindowedButtons(host, allButtons);
  const visible = getVisibleButtons(host).length;
  const isEmpty = host.buttons().filter((button) => !button.hidden).length === 0;
  const trailing = getTrailing(host);
  const positions = positionsFor(visible + trailing.length).slice(visible);
  const showOverflow = trailing.includes('overflow');
  const hasHeader = host.hasHeaderContent;
  const hasLabel = host.label.trim() !== '' || hasHeader;
  const hasCaption = host.querySelector(':scope > [slot="caption"]') !== null;
  const gap = host.gap ?? 'sm';
  const externalName = hasLabel
    ? host.pseudoLocale
      ? host.label
      : undefined
    : (host.accessibleName || undefined);
  const displayLabel = host.pseudoLocale ? toPseudoLocale(host.label) : host.label;
  const direction = host.resolvedDirection;
  const locale = host.effectiveLocale;
  const externalDesc = resolveExternalIds(
    host.ownerDocument,
    host.getAttribute('aria-describedby')
  );
  const showTextAlt = host.textAlternative !== 'hidden';
  const textAlt = showTextAlt ? host.describe() : '';
  const groupRole = host.getAttribute('role') === 'toolbar' ? 'toolbar' : 'group';
  const separateTrigger = host.separator === 'all' && visible > 0;
  const place = (kind: 'overflow' | 'menu' | 'clear'): string => positions[trailing.indexOf(kind)] ?? 'last';
  const selecting = host.mode !== 'action';
  const rawReason = host.disabled ? (host.disabledReason?.trim() ?? '') : '';
  const reason = rawReason && host.pseudoLocale ? toPseudoLocale(rawReason) : rawReason;
  const guidance = getStateGuidance(host);
  const describedby = [
    hasCaption ? 'caption' : '',
    reason ? 'reason' : '',
    host.readOnly ? 'readonly-note' : '',
    externalDesc ? 'host-description' : '',
    showTextAlt ? 'text-alternative' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const groupStyle = host.nonce
    ? nothing
    : `--war-group-gap: ${gap === 'none' ? '0' : `var(--war-space-${gap})`}`;
  return { windowResult, visible, isEmpty, trailing, positions, showOverflow, hasHeader, hasLabel, hasCaption, gap, externalName, displayLabel, direction, locale, externalDesc, showTextAlt, textAlt, groupRole, separateTrigger, place, selecting, rawReason, reason, guidance, describedby, groupStyle };
}
