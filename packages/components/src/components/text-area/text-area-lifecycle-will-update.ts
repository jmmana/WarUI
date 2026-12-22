import type { PropertyValues } from 'lit';
import {
  sanitizeTextAreaValueInput,
  sanitizeNumericConstraint,
  normalizeRenderBudget,
  normalizeSamplingMode,
  normalizeResizeMode,
} from './text-area-reliability-helpers.js';
import {
  getNormalizedBidi,
  getNormalizedUnitSystem,
  getNormalizedWritingMode,
  parseLocalizedNumber,
} from './text-area-i18n-helpers.js';
import { validateMessage } from '@warlockcode/warui-core';
import {
  normalizeAnnounceLevel,
  normalizeTextAlternativeMode,
  normalizeMotionMode,
} from './text-area-a11y-helpers.js';
import {
  normalizeTheme,
  normalizeColorScale,
} from './text-area-theming-helpers.js';
import { normalizeLanguageItems } from './text-area-patterns-helpers.js';
import { getReconciledMentionTokens } from './text-area-editing-helpers.js';
import { getReconciledAnnotations } from './text-area-collaboration-helpers.js';
import { applyResizeObservation } from './text-area-layout-observation.js';
import { applyLazyPartsObserver } from './text-area-lazy-features.js';
import {
  getShadowActiveElement,
  hasTooltipContent,
} from './text-area-accessibility.js';
import { getNow, handlePerfNow } from './text-area-host-utilities.js';
import {
  getLocale,
  getMessage,
  handlePreloadCatalogFor,
} from './text-area-i18n-messages.js';
import { syncScopedInheritance } from './text-area-theming.js';
import { syncFormValue } from './text-area-form-integration.js';
import { handleCancelAsyncValidation } from './text-area-validation-events.js';
import {
  applyProgrammaticHistoryRule,
  handleTrimHistoryToLimit,
} from './text-area-history.js';
import {
  emitMentionsIfChanged,
  handleRefreshActiveMentionItems,
} from './text-area-mentions.js';
import { updateFindMatches } from './text-area-find-replace.js';
import {
  handleCheckAndRestoreDraft,
  syncSaveTimeTicker,
} from './text-area-drafts.js';
import { handleAnnounceSaveStateIfChanged } from './text-area-announcements.js';
import { loadRecentValues } from './text-area-recent-values.js';
import { resolveActiveLanguageCode } from './text-area-patterns-language.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Will update for the text area. @exception default-path */
export function willUpdate( host: WarTextAreaHost, changed: PropertyValues, ): void { host.isReflectingDefaults = !host.hasUpdated; host.renderStartTimeMs = handlePerfNow(host);
  if (changed.has('value')) {
    const sanitized = sanitizeTextAreaValueInput(host.value);
    if (typeof host.value !== 'string') { host.value = sanitized.value;
    } host.invalidDataReasonState = sanitized.invalidReason;
  }
  if (changed.has('maxPoints') && host.maxPoints !== undefined) {
    const checked = sanitizeNumericConstraint(host.maxPoints);
    if (checked.invalidReason) { host.invalidDataReasonState = checked.invalidReason; host.maxPoints = undefined;
    } else { host.maxPoints = checked.value;
    }
  }
  if (changed.has('renderBudget')) { host.renderBudget = normalizeRenderBudget(host.renderBudget);
  }
  if (changed.has('sampling')) { host.sampling = normalizeSamplingMode(host.sampling);
  }
  if (changed.has('resizeMode')) { host.resizeMode = normalizeResizeMode(host.resizeMode);
    if (host.resizeMode === 'compact') { host.containerTierState = 'compact';
    } else if (host.isConnected) { applyResizeObservation(host);
    }
  }
  if (changed.has('sharedObservers') && host.isConnected) { applyResizeObservation(host); applyLazyPartsObserver(host);
  }
  if (changed.has('lazyParts') && host.isConnected) { applyLazyPartsObserver(host);
  }
  if (changed.has('fixedLocale')) { handlePreloadCatalogFor(host, getLocale(host));
  }
  if (changed.has('bidi')) { host.bidi = getNormalizedBidi(host.bidi);
  }
  if (changed.has('unitSystem') && host.unitSystem !== undefined) { host.unitSystem = getNormalizedUnitSystem(host.unitSystem);
  }
  if (changed.has('writingMode')) { host.writingMode = getNormalizedWritingMode(host.writingMode);
  }
normalizeDisplayProps(host, changed);
saveFocusState(host);
syncAttributeProps(host, changed);
syncCodeAndValueChanges(host, changed);
syncPersistenceProps(host, changed);

}

/** Normalize display props for willUpdate. @exception default-path */
function normalizeDisplayProps(host: WarTextAreaHost, changed: PropertyValues): void {
  if (changed.has('messageFormat') && host.messageFormat != null) {
    if (validateMessage(host.messageFormat).length > 0) { host.messageFormat = undefined;
    }
  }
  if (changed.has('abbreviate') && typeof host.abbreviate === 'string') { host.abbreviate = parseLocalizedNumber(host.abbreviate);
  }
  if (changed.has('maxLength') && typeof host.maxLength === 'string') { host.maxLength = parseLocalizedNumber(host.maxLength);
  }
  if (changed.has('minLength') && typeof host.minLength === 'string') { host.minLength = parseLocalizedNumber(host.minLength);
  }
  if (changed.has('locale')) { handlePreloadCatalogFor(host, getLocale(host));
  }
  if (changed.has('announceLevel')) { host.announceLevel = normalizeAnnounceLevel(host.announceLevel);
    if (host.announceLevel === 'off') {
      if (host.announceTimer !== undefined) {
        clearTimeout(host.announceTimer); host.announceTimer = undefined;
      } host.announceQueue = [];
    }
  }
  if (changed.has('textAlternative')) { host.textAlternative = normalizeTextAlternativeMode(host.textAlternative);
  }
  if (changed.has('motion')) { host.motion = normalizeMotionMode(host.motion);
  }
  if (changed.has('theme')) { host.theme = normalizeTheme(host.theme); syncScopedInheritance(host);
  }
  if (changed.has('colorScale')) { host.colorScale = normalizeColorScale(host.colorScale);
  }
  if (changed.has('density') && host.hasUpdated) { host.isDensityExplicitlySet = true;
  }
  if (changed.has('value') && host.value.length === 0) { host.hasSelection = false;
  }
  if (changed.has('pointerDisabled') && host.pointerDisabled) { host.activePointerDrag = undefined; host.isTooltipHovered = false;
    if (!host.focused) host.isTooltipOpen = false;
  }
  if (changed.has('tooltip') && !hasTooltipContent(host)) { host.isTooltipOpen = false;
  }
}

/** Save focus state for willUpdate. @exception default-path */
function saveFocusState(host: WarTextAreaHost): void {
  const activeShadowEl = getShadowActiveElement(host); host.lastFocusedPopupId = activeShadowEl
    ? activeShadowEl.closest('[part="emoji-picker"]')
      ? 'emoji'
      : activeShadowEl.closest('[part="snippets-menu"]')
        ? 'snippets'
        : activeShadowEl.closest('[part="find-bar"]')
          ? 'find'
          : activeShadowEl.closest('[part="versions-panel"]')
            ? 'versions'
            : activeShadowEl.closest('[part="recent-values-menu"]')
              ? 'recent'
              : activeShadowEl.closest('[part="annotations"]')
                ? 'annotation'
                : null
    : null;

  const textarea = host.textareaElement;
  if (textarea && activeShadowEl === textarea && !host.savedSelection) { host.savedSelection = {
      start: textarea.selectionStart,
      end: textarea.selectionEnd,
    };
  }
}

/** Sync attribute props for willUpdate. @exception default-path */
function syncAttributeProps(host: WarTextAreaHost, changed: PropertyValues): void {
  if (host.hasUpdated) {
    if (changed.has('spellcheck')) host.isSpellcheckSet = true;
    if (changed.has('autocorrect')) host.isAutocorrectSet = true;
    if (changed.has('autocapitalize')) host.isAutocapitalizeSet = true;
    if (changed.has('autocomplete')) host.isAutocompleteSet = true;
    if (changed.has('rows')) host.isRowsExplicitlySet = true;
    if (changed.has('autoGrow')) host.isAutoGrowExplicitlySet = true;
    if (changed.has('maxRows')) host.isMaxRowsExplicitlySet = true;
    if (changed.has('wrap')) host.isWrapExplicitlySet = true;
    if (changed.has('lineNumbers')) host.isLineNumbersExplicitlySet = true;
    if (changed.has('copyButton')) host.isCopyButtonExplicitlySet = true;
    if (changed.has('tabBehavior')) host.isTabBehaviorExplicitlySet = true;
    if (changed.has('showCount')) host.isShowCountExplicitlySet = true;
    if (changed.has('attachable')) host.isAttachableExplicitlySet = true;
    if (changed.has('fontFamily')) host.isFontFamilyExplicitlySet = true;
    if (changed.has('maxLength')) host.isMaxLengthExplicitlySet = true;
  }
  if (changed.has('translations')) { host.internalTranslations = { ...host.translations };
    const langItems = normalizeLanguageItems(host.languages);
    const activeLang = resolveActiveLanguageCode(host, langItems);
    if (activeLang && host.internalTranslations[activeLang] !== undefined) { host.pendingInternalValue = host.internalTranslations[activeLang]; host.value = host.internalTranslations[activeLang]!;
    }
  }
  if (changed.has('languages') || changed.has('activeLanguage')) {
    const langItems = normalizeLanguageItems(host.languages);
    const activeLang = resolveActiveLanguageCode(host, langItems);
    if (activeLang) {
      if ( host.internalTranslations[activeLang] === undefined && host.value.length > 0 &&
        Object.keys(host.internalTranslations).length === 0
      ) { host.internalTranslations = {
          ...host.internalTranslations,
          [activeLang]: host.value,
        };
      } else if (
        changed.has('activeLanguage') && host.internalTranslations[activeLang] !== undefined && host.value !== host.internalTranslations[activeLang]
      ) {
        const nextVal = host.internalTranslations[activeLang]; host.pendingInternalValue = nextVal; host.value = nextVal;
      }
    }
  }
}

/** Sync code and value changes for willUpdate. @exception default-path */
function syncCodeAndValueChanges(host: WarTextAreaHost, changed: PropertyValues): void {
  if (changed.has('codeMode') || changed.has('fontFamily')) {
    const isCode = host.codeMode || host.fontFamily === 'mono' || host.fontFamily === 'monospace';
    if (!host.isSpellcheckSet) host.spellcheck = !isCode;
    if (!host.isAutocorrectSet) host.autocorrect = !isCode;
    if (!host.isAutocapitalizeSet) { host.autocapitalize = isCode ? 'off' : 'sentences';
    }
    if (!host.isAutocompleteSet) { host.autocomplete = isCode ? 'off' : '';
    }
  }
  if (
    changed.has('value') && host.hasUpdated && host.deferExternalUpdates &&
    !host.controlled && host.pendingInternalValue !== host.value &&
    (host.focused || host.isComposing)
  ) {
    const prevVal: unknown = changed.get('value');
    if (typeof prevVal === 'string' && prevVal !== host.value) { host.pendingExternalValue = host.value; host.pendingInternalValue = prevVal; host.value = prevVal;
      const notice = getMessage(host, 'textAreaExternalUpdateDeferred'); host.transientNotice = notice; host.announce(notice);
    }
  }
  if (changed.has('value') && host.hasUpdated) {
    if (host.pendingInternalValue === host.value) { host.pendingInternalValue = undefined;
    } else {
      const previousVal = host.committedValue; host.pendingInternalValue = undefined; applyProgrammaticHistoryRule(host, host.value); host.mentionTokens = getReconciledMentionTokens( host.mentionTokens, host.value, ); host.annotations = getReconciledAnnotations( host.annotations,
        previousVal, host.value,
      ); host.committedValue = host.value;
      if (host.findOpen && host.findQuery) { updateFindMatches(host, false);
      } emitMentionsIfChanged(host);
    }
  }
  if (changed.has('remoteChange') && host.remoteChange) {
    void host.applyRemoteChange(host.remoteChange);
  }
  if (changed.has('saveState') || changed.has('savedAt')) {
    if (host.saveState === 'saved' && host.savedAt === undefined) { host.internalSavedAt = getNow(host);
    } syncSaveTimeTicker(host); handleAnnounceSaveStateIfChanged(host);
  }
}

/** Sync persistence props for willUpdate. @exception default-path */
function syncPersistenceProps(host: WarTextAreaHost, changed: PropertyValues): void {
  if (changed.has('defaultEncoding')) { host.selectedEncoding = host.defaultEncoding;
  }
  if (changed.has('defaultLineEnding')) { host.selectedLineEnding = host.defaultLineEnding;
  }
  if (
    (changed.has('draftKey') || changed.has('draftStorage')) &&
    !host.isDraftRestoreChecked &&
    (host.draftKey || host.draftStorage)
  ) {
    void handleCheckAndRestoreDraft(host);
  }
  if (
    changed.has('recentValues') ||
    changed.has('name') ||
    changed.has('sensitive')
  ) { loadRecentValues(host);
  }
  if (changed.has('historyLimit')) { handleTrimHistoryToLimit(host);
  }
  if (changed.has('mentions') || changed.has('triggers')) {
    if (host.isMentionOpen && host.activeMention) { handleRefreshActiveMentionItems(host);
    }
    if (host.hasUpdated) { emitMentionsIfChanged(host);
    }
  }
  if (
    changed.has('value') ||
    changed.has('disabled') ||
    changed.has('submitAs') ||
    changed.has('name') ||
    changed.has('rating') ||
    changed.has('selectedTags') ||
    changed.has('translations') ||
    changed.has('pattern')
  ) { syncFormValue(host);
  }
  if (changed.has('asyncValidator') && !host.asyncValidator) { handleCancelAsyncValidation(host);
  }
}

