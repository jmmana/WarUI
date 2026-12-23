import { abbreviateCopyLabel, safeLineHeight, toCopyPseudoLocale, truncateBidiMiddle } from './copy-i18n.js';
import { resolveIdListText, resolveItemPosition } from './copy-a11y.js';
import { formatDeterministicCount } from './copy-reliability.js';
import type { CopyButtonHost } from './copy-button-host.js';
import { hasSlotContent, getReasonText, getStateMessage } from './copy-manual-fallback.js';
import { formatCountDisplay } from './copy-locale-formatting.js';
import { resolveComputedLabel } from './copy-accessibility-announce.js';

/** The label, name and accessibility values the copy button templates share. */
export type CopyRenderView = ReturnType<typeof resolveCopyRenderView>;

/** Resolves the label, name, description and position values used by the templates. */
export function resolveCopyRenderView(host: CopyButtonHost) {
  const defaultText = host.t('copy');
  const dir = host.resolvedDirection;
  const bidiDir = host.bidi === 'none' ? undefined : 'auto';
  const customLineHeight = safeLineHeight(host.lineHeight);
  const hasHeader = hasSlotContent(host, 'header');
  const hasTooltipSlot = hasSlotContent(host, 'tooltip');
  const hasEmptySlot = hasSlotContent(host, 'empty');
  const { fullLabel, shortenedLabel, wasShortened, name, accessibleName } = resolveCopyLabelNames(host, defaultText);
  const described = resolveCopyDescriptions(host, { hasTooltipSlot, hasEmptySlot });
  const formattedCount = host.fixedLocale
    ? formatDeterministicCount(host.count, host.fixedLocale)
    : formatCountDisplay(host, host.count);
  const { position, size } = resolveItemPosition(
    host.getAttribute('aria-posinset'),
    host.getAttribute('aria-setsize'),
    host.itemPosition,
    host.itemCount,
  );
  const role =
    host.itemRole ?? (host.getAttribute('role')?.trim() || undefined);
  const level = host.getAttribute('aria-level')?.trim() || undefined;
  return { defaultText, dir, bidiDir, customLineHeight, hasHeader, hasTooltipSlot, hasEmptySlot, fullLabel, shortenedLabel, wasShortened, name, accessibleName, ...described, formattedCount, position, size, role, level };
}

/** Resolves the full, shortened and accessible names of the label. */
function resolveCopyLabelNames(host: CopyButtonHost, defaultText: string) {
  const rawLabel = host.label.trim();
  const fullLabel = rawLabel
    ? host.pseudoLocale
      ? toCopyPseudoLocale(rawLabel)
      : rawLabel
    : defaultText;
  const shortenedLabel =
    host.truncateMiddle && host.truncateMiddle > 0
      ? truncateBidiMiddle(
          fullLabel,
          host.truncateMiddle,
          host.effectiveLocale,
        )
      : host.abbreviate && host.abbreviate > 0
        ? abbreviateCopyLabel(
            fullLabel,
            host.abbreviate,
            host.effectiveLocale,
          )
        : fullLabel;
  const wasShortened = shortenedLabel !== fullLabel;
  const { ariaLabel: computedAriaLabel, accessibleName } =
    resolveComputedLabel(host, defaultText);
  const name = wasShortened
    ? fullLabel
    : host.pseudoLocale && computedAriaLabel
      ? toCopyPseudoLocale(computedAriaLabel)
      : computedAriaLabel;
  return { fullLabel, shortenedLabel, wasShortened, name, accessibleName };
}

/** Resolves the description texts and the aria-describedby id list. */
function resolveCopyDescriptions(host: CopyButtonHost, slots: { hasTooltipSlot: boolean; hasEmptySlot: boolean }) {
  const { hasTooltipSlot, hasEmptySlot } = slots;
  const hasCustomTooltip =
    host.state === 'idle' && Boolean(host.tooltip.trim());
  const extDesc = resolveIdListText(
    host.getRootNode(),
    host.ownerDocument,
    host.getAttribute('aria-describedby'),
  );
  const showDesc = host.textAlternative !== 'none';
  const descriptionText = showDesc ? host.describe() : '';
  const stateMsg = getStateMessage(host);
  const reasonId = host.isEmpty && hasEmptySlot ? 'empty' : 'reason';
  const describedBy =
    [
      getReasonText(host) || (host.isEmpty && hasEmptySlot) ? reasonId : '',
      host.hint.trim() ? 'hint' : '',
      hasCustomTooltip || (hasTooltipSlot && host.nameTip) ? 'tip' : '',
      showDesc ? 'description' : '',
      extDesc ? 'external-description' : '',
      stateMsg ? 'state-message' : '',
    ]
      .filter(Boolean)
      .join(' ') || undefined;
  return { hasCustomTooltip, extDesc, showDesc, descriptionText, stateMsg, describedBy };
}
