import type { WarTextAreaDraftRecord, WarTextAreaFileEncoding, WarTextAreaLineEnding } from './text-area-collaboration-helpers.js';
import type { WarTextAreaPreviewMode } from './text-area-patterns-helpers.js';
import type { WarTextAreaContainerTier, WarTextAreaErrorBoundaryState, WarTextAreaLazyFeature, WarTextAreaLazyFeatureStatus } from './text-area-reliability-helpers.js';
import type { PropertyDeclarations } from 'lit';
import { TextAreaBasePatternsApi } from './text-area-base-patterns-api.js';

/** Internal feature state properties of the text area. */
export abstract class TextAreaBaseFeatureStateProperties extends TextAreaBasePatternsApi {
  static override properties: PropertyDeclarations = {
    internalSavedAt: { state: true },

    saveTimeTick: { state: true },

    draftBannerState: { state: true },

    draftConflictRecord: { state: true },

    editingAltAttachmentId: { state: true },

    altDraftText: { state: true },

    activeAnnotationId: { state: true },

    annotationComposerOpen: { state: true },

    annotationComposerText: { state: true },

    annotationReplyText: { state: true },

    versionsOpen: { state: true },

    selectedVersionId: { state: true },

    isTransformLoading: { state: true },

    transformPreview: { state: true },

    transformError: { state: true },

    canUndoTransform: { state: true },

    selectedEncoding: { state: true },

    selectedLineEnding: { state: true },

    recentValuesOpen: { state: true },

    storedRecentValues: { state: true },

    previewMode: { state: true },

    isIncludeQuotedReply: { state: true },

    emailGuardError: { state: true },

    isFieldsetDisabled: { state: true },

    isPartsActivated: { state: true },

    containerTierState: { state: true },

    boundaryErrorState: { state: true },

    invalidDataReasonState: { state: true },

    isIncrementalAnimating: { state: true },

    lazyFeatureState: { state: true },

    diagnosticsTab: { state: true },
  };

  private declare internalSavedAt: number | undefined;

  private declare saveTimeTick: number;

  private declare draftBannerState: 'none' | 'restored' | 'conflict';

  private declare draftConflictRecord: WarTextAreaDraftRecord | undefined;

  private declare editingAltAttachmentId: string | null;

  private declare altDraftText: string;

  private declare activeAnnotationId: string | null;

  private declare annotationComposerOpen: boolean;

  private declare annotationComposerText: string;

  private declare annotationReplyText: string;

  private declare versionsOpen: boolean;

  private declare selectedVersionId: string | null;

  private declare isTransformLoading: boolean;

  private declare transformPreview:
    | {
        action?: string;
        originalText: string;
        text: string;
        summary?: string;
        language?: string;
      }
    | undefined;

  private declare transformError: string;

  private declare canUndoTransform: boolean;

  private declare selectedEncoding: WarTextAreaFileEncoding;

  private declare selectedLineEnding: WarTextAreaLineEnding;

  private declare recentValuesOpen: boolean;

  private declare storedRecentValues: readonly string[];

  private declare previewMode: WarTextAreaPreviewMode;

  private declare isIncludeQuotedReply: boolean;

  private declare emailGuardError: string;

  private declare isFieldsetDisabled: boolean;

  private declare isPartsActivated: boolean;

  private declare containerTierState: WarTextAreaContainerTier;

  private declare boundaryErrorState: WarTextAreaErrorBoundaryState;

  private declare invalidDataReasonState: string | null;

  private declare isIncrementalAnimating: boolean;

  private declare lazyFeatureState: Record<
    WarTextAreaLazyFeature,
    WarTextAreaLazyFeatureStatus
  >;

  private declare diagnosticsTab: 'timings' | 'warnings' | 'events';

  /** Sets the state of the lazy features to its initial values. */
  constructor() {
    super();
    this.internalSavedAt = undefined;
    this.saveTimeTick = 0;
    this.draftBannerState = 'none';
    this.draftConflictRecord = undefined;
    this.editingAltAttachmentId = null;
    this.altDraftText = '';
    this.activeAnnotationId = null;
    this.annotationComposerOpen = false;
    this.annotationComposerText = '';
    this.annotationReplyText = '';
    this.versionsOpen = false;
    this.selectedVersionId = null;
    this.isTransformLoading = false;
    this.transformPreview = undefined;
    this.transformError = '';
    this.canUndoTransform = false;
    this.selectedEncoding = 'utf-8';
    this.selectedLineEnding = 'lf';
    this.recentValuesOpen = false;
    this.storedRecentValues = [];
    this.previewMode = 'write';
    this.isIncludeQuotedReply = true;
    this.emailGuardError = '';
    this.isFieldsetDisabled = false;
    this.isPartsActivated = false;
    this.containerTierState = 'full';
    this.boundaryErrorState = {
      hasError: false,
      source: '',
      message: '',
      recoverable: true,
      timestamp: 0,
      lastGoodValue: '',
      retryCount: 0,
    };
    this.invalidDataReasonState = null;
    this.isIncrementalAnimating = false;
    this.lazyFeatureState = {
      editing: { feature: 'editing', status: 'idle' },
      collaboration: { feature: 'collaboration', status: 'idle' },
      'import-export': { feature: 'import-export', status: 'idle' },
      diagnostics: { feature: 'diagnostics', status: 'idle' },
    };
    this.diagnosticsTab = 'timings';
  }

}
