import type { WarTextAreaHighlightRange } from './text-area-helpers.js';
import type {
  WarTextAreaDictationState,
  WarTextAreaSpeakingState,
} from './text-area-editing-helpers.js';
import type {
  WarTextAreaSaveState,
  WarTextAreaDraftRecord,
  WarTextAreaFileEncoding,
  WarTextAreaLineEnding,
} from './text-area-collaboration-helpers.js';
import type { WarTextAreaPreviewMode } from './text-area-patterns-helpers.js';
import type { WarTextAreaResolvedTheme } from './text-area-theming-helpers.js';
import type {
  WarTextAreaContainerTier,
  WarTextAreaErrorBoundaryState,
  WarTextAreaLazyFeature,
  WarTextAreaLazyFeatureStatus,
} from './text-area-reliability-helpers.js';

/** Private reactive state flags of the text area, as moved code sees them. */
export interface WarTextAreaStateInternals {
  focused: boolean;
  manualHeight: number | undefined;
  manualWidth: number | undefined;
  isValidating: boolean;
  reported: boolean;
  transientNotice: string;
  asyncResult:
    | {
        valid: boolean;
        message?: string;
        suggestion?: string;
        highlights?: readonly WarTextAreaHighlightRange[];
      }
    | undefined;
  isMentionOpen: boolean;
  mentionActiveIndex: number;
  emojiPickerOpen: boolean;
  recentEmojis: readonly string[];
  isSnippetsMenuOpen: boolean;
  findOpen: boolean;
  findQuery: string;
  findReplaceText: string;
  findCaseSensitive: boolean;
  findWholeWord: boolean;
  findCurrentIndex: number;
  isDragActive: boolean;
  isTabEscaped: boolean;
  dictationState: WarTextAreaDictationState;
  speakingState: WarTextAreaSpeakingState;
  speechStatusMessage: string;
  activePlaceholderIndex: number;
  copyState: 'idle' | 'copied' | 'error';
  hasPrefixSlot: boolean;
  hasSuffixSlot: boolean;
  hasActionsSlot: boolean;
  hasHeaderSlot: boolean;
  hasFooterSlot: boolean;
  internalSaveState: WarTextAreaSaveState;
  internalSavedAt: number | undefined;
  saveTimeTick: number;
  draftBannerState: 'none' | 'restored' | 'conflict';
  draftConflictRecord: WarTextAreaDraftRecord | undefined;
  editingAltAttachmentId: string | null;
  altDraftText: string;
  activeAnnotationId: string | null;
  annotationComposerOpen: boolean;
  annotationReplyText: string;
  versionsOpen: boolean;
  selectedVersionId: string | null;
  isTransformLoading: boolean;
  transformPreview:
    | {
        action?: string;
        originalText: string;
        text: string;
        summary?: string;
        language?: string;
      }
    | undefined;
  transformError: string;
  canUndoTransform: boolean;
  selectedEncoding: WarTextAreaFileEncoding;
  selectedLineEnding: WarTextAreaLineEnding;
  recentValuesOpen: boolean;
  storedRecentValues: readonly string[];
  previewMode: WarTextAreaPreviewMode;
  isIncludeQuotedReply: boolean;
  emailGuardError: string;
  isFocusVisible: boolean;
  isTooltipOpen: boolean;
  isSystemReducedMotion: boolean;
  hovered: boolean;
  hasSelection: boolean;
  hasLabelSlot: boolean;
  hasTooltipSlot: boolean;
  hasEmptySlot: boolean;
  isSystemDarkScheme: boolean;
  scopedThemeState: WarTextAreaResolvedTheme | undefined;
  scopedDensityState: 'compact' | 'comfortable' | 'spacious' | undefined;
  autoGrowHeightPx: number | undefined;
  autoGrowOverflowY: 'auto' | 'hidden' | undefined;
  isPartsActivated: boolean;
  containerTierState: WarTextAreaContainerTier;
  boundaryErrorState: WarTextAreaErrorBoundaryState;
  invalidDataReasonState: string | null;
  isIncrementalAnimating: boolean;
  lazyFeatureState: Record<
    WarTextAreaLazyFeature,
    WarTextAreaLazyFeatureStatus
  >;
}
