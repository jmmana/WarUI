import { resolveVisibleRows, normalizeCols, getNormalizedResize, resolveLabelPlacement, resolveFontFamily, resolveFontSize, resolveLineHeight } from './text-area-helpers.js';
import { normalizeSize, normalizeVariant, normalizeScrollbar } from './text-area-presentation-helpers.js';
import { normalizeTabBehavior } from './text-area-editing-helpers.js';
import { getNormalizedWritingMode, type WarTextAreaBidi, getNormalizedBidi, hasTallScript } from './text-area-i18n-helpers.js';

import { resolveEffectiveBoxConfig } from './text-area-layout-sizing.js';
import { getLocale, getMessage } from './text-area-i18n-messages.js';
import { isStrictCspActive } from './text-area-theming.js';
import { computeValidationState } from './text-area-validation-state.js';

import { getSaveState } from './text-area-drafts.js';

import type { WarTextAreaHost } from './text-area-host.js';

/** Compute the layout modes state of render. @exception default-path */
export function computeLayoutModes(host: WarTextAreaHost) {
  const box = resolveEffectiveBoxConfig(host);
  const visibleRows = resolveVisibleRows(box.rows, host.minRows);
  const cols = normalizeCols(host.cols);
  const resizeMode = getNormalizedResize(host.resize);
  const wrapMode = box.wrap;
  const sizeMode = normalizeSize(host.size);
  const densityMode = host.resolvedDensity;
  const variantMode = normalizeVariant(host.variant);
  const scrollbarMode = normalizeScrollbar(host.scrollbar);
  const placement = resolveLabelPlacement( host.labelPlacement, host.floatingLabel,
  );
  const isFloated =
    placement === 'floating' &&
    (host.focused || host.value.length > 0 || host.placeholder.length > 0);
  const activeReason = host.isEffectivelyDisabled
    ? host.disabledReason
    : host.readOnly
      ? host.readOnlyReason
      : '';
  return { box, visibleRows, cols, resizeMode, wrapMode, sizeMode, densityMode, variantMode, scrollbarMode, placement, isFloated, activeReason };
}

/** Compute the input hints state of render. @exception default-path */
export function computeInputHints(host: WarTextAreaHost, state: ReturnType<typeof computeLayoutModes>) {
  const { box } = state;

  const isCodeDefaults = host.codeMode ||
    box.isCode ||
    box.fontFamily === 'mono' ||
    box.fontFamily === 'monospace';
  const effectiveSpellcheck = host.isSpellcheckSet ? host.spellcheck
    : isCodeDefaults
      ? false
      : host.spellcheck;
  const effectiveAutocorrect = host.isAutocorrectSet ? host.autocorrect
    : isCodeDefaults
      ? false
      : host.autocorrect;
  const effectiveAutocapitalize = host.isAutocapitalizeSet ? host.autocapitalize
    : isCodeDefaults
      ? 'off'
      : host.autocapitalize;
  const effectiveAutocomplete = host.isAutocompleteSet ? host.autocomplete
    : isCodeDefaults
      ? 'off'
      : host.autocomplete;

  const tabIndentActive = normalizeTabBehavior(box.tabBehavior) === 'indent';
  const placeholderHintText = host.activePlaceholders.length > 0 && host.activePlaceholderIndex >= 0
      ? getMessage(host, 'textAreaSnippetPlaceholderHint', {
          current: host.activePlaceholderIndex + 1,
          total: host.activePlaceholders.length,
        })
      : '';
  const tabHintText = placeholderHintText
    ? placeholderHintText
    : tabIndentActive
      ? getMessage( host, host.isTabEscaped ? 'textAreaTabEscapedHint' : 'textAreaTabIndentHint',
        )
      : '';

  const chatHintText =
    box.sendMode !== 'none'
      ? getMessage( host, box.sendMode === 'enter'
            ? 'textAreaChatHintEnter'
            : 'textAreaChatHintModEnter',
        )
      : '';
  return { effectiveSpellcheck, effectiveAutocorrect, effectiveAutocapitalize, effectiveAutocomplete, tabHintText, chatHintText };
}

/** Compute the footer state state of render. @exception default-path */
export function computeFooterState(host: WarTextAreaHost, state: ReturnType<typeof computeLayoutModes> & ReturnType<typeof computeInputHints>) {
  const { box, tabHintText, chatHintText } = state;

  const validation = computeValidationState(host);
  const hasVisibleError = validation.visibleErrors.length > 0;
  const hasWarning = validation.warnings.length > 0;
  const successText = !hasVisibleError ? host.success.trim() : '';
  const hintText = host.hint.trim();
  const hasCounter =
    box.showCount || host.showWords || host.showLines ||
    Boolean(host.messageFormat);
  const formattedDateStr = host.formattedDate;
  const hasSaveIndicator = getSaveState(host) !== 'idle';
  const hasFooterMessages =
    hasVisibleError ||
    hasWarning ||
    Boolean(successText) ||
    Boolean(hintText) ||
    Boolean(tabHintText) ||
    Boolean(chatHintText) || host.isValidating;

  const containerStateClass = hasVisibleError
    ? 'state-error'
    : hasWarning
      ? 'state-warning'
      : successText
        ? 'state-success'
        : '';
  return { validation, hasVisibleError, hasWarning, successText, hintText, hasCounter, formattedDateStr, hasSaveIndicator, hasFooterMessages, containerStateClass };
}

/** Compute the typography metrics state of render. @exception default-path */
export function computeTypographyMetrics(host: WarTextAreaHost, state: ReturnType<typeof computeLayoutModes>) {
  const { box, sizeMode } = state;

  const activeWritingMode = getNormalizedWritingMode(host.writingMode);
  const effectiveBidi: WarTextAreaBidi = host.isolate
    ? getNormalizedBidi(host.bidi)
    : 'none';
  const resolvedDir = host.resolvedDirection;
  const activeLocaleStr = getLocale(host);
  const explicitHostDir = host.getAttribute('dir')?.trim().toLowerCase();

  const fontFamilyCss = resolveFontFamily(box.fontFamily);
  const fontSizeCss = resolveFontSize(host.fontSize || sizeMode);
  const scriptNeedsTallLineHeight =
    !host.lineHeight.trim() &&
    (activeWritingMode !== 'horizontal-tb' ||
      hasTallScript(`${host.label}${host.value}`));
  const lineHeightCss = scriptNeedsTallLineHeight
    ? '1.75'
    : resolveLineHeight(host.lineHeight);
  const numericLineHeight = Number.parseFloat(host.lineHeight);
  const lineHeightFactor =
    Number.isFinite(numericLineHeight) && numericLineHeight > 0
      ? numericLineHeight
      : host.lineHeight === 'tight'
        ? 1.25
        : host.lineHeight === 'relaxed' || scriptNeedsTallLineHeight
          ? 1.75
          : 1.5;
  return { activeWritingMode, effectiveBidi, resolvedDir, activeLocaleStr, explicitHostDir, fontFamilyCss, fontSizeCss, lineHeightCss, lineHeightFactor };
}

/** Compute the style strings state of render. @exception default-path */
export function computeStyleStrings(host: WarTextAreaHost, state: ReturnType<typeof computeLayoutModes> & ReturnType<typeof computeTypographyMetrics>) {
  const { visibleRows, fontFamilyCss, fontSizeCss, lineHeightCss, lineHeightFactor, resizeMode } = state;

  const sharedTypographyVars = [
    `--_min-rows:${visibleRows}`,
    `--_font-family:${fontFamilyCss}`,
    `--_font-size:${fontSizeCss}`,
    `--_line-height:${lineHeightCss}`,
    `--_line-height-factor:${lineHeightFactor}`,
  ];

  const textareaRules = [
    ...sharedTypographyVars,
    `resize:${resizeMode}`, host.minHeight ? `min-block-size:${host.minHeight}` : '', host.maxHeight ? `max-block-size:${host.maxHeight}` : '', host.minWidth ? `min-inline-size:${host.minWidth}` : '', host.maxWidth ? `max-inline-size:${host.maxWidth}` : '', host.manualHeight !== undefined ? `block-size:${host.manualHeight}px` : '', host.manualWidth !== undefined ? `inline-size:${host.manualWidth}px` : '',
  ].filter(Boolean);

  const textareaStyles = textareaRules.join(';');
  const backdropStyles = sharedTypographyVars.join(';');
  const containerStyles = host.manualWidth !== undefined
      ? `inline-size:${host.manualWidth}px`
      : '';

  const strictCsp = isStrictCspActive(host);
  if (strictCsp) {
    const cspTextareaRules = [
      ...textareaRules, host.autoGrowHeightPx !== undefined
        ? `height:${host.autoGrowHeightPx}px`
        : '', host.autoGrowOverflowY ? `overflow-y:${host.autoGrowOverflowY}` : '',
    ].filter(Boolean);
    const blocks = [
      `.textarea { ${cspTextareaRules.join('; ')}; }`,
      `.backdrop { ${sharedTypographyVars.join('; ')}; }`,
    ];
    if (containerStyles) blocks.push(`.container { ${containerStyles}; }`); host.lastCspStyleText = blocks.join('\n');
  } else { host.lastCspStyleText = '';
  }
  return { textareaStyles, backdropStyles, containerStyles, strictCsp };
}
