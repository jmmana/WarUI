import type {
  WarTextAreaAnnotation,
  WarTextAreaAnnotationReply,
  WarTextAreaVersion,
  WarTextAreaRemoteChange,
  WarTextAreaResolvedMention,
} from './text-area-collaboration-helpers.js';
import type {
  WarTextAreaPreviewMode,
  WarTextAreaSmsAnalysis,
  WarTextAreaReviewValue,
  WarTextAreaNoteParts,
} from './text-area-patterns-helpers.js';
import type { WarTextAreaAnnounceLevel } from './text-area-a11y-helpers.js';
import type {
  WarTextAreaPerfMetrics,
  WarTextAreaLazyFeature,
  WarTextAreaContainerTier,
} from './text-area-reliability-helpers.js';

export interface WarTextAreaAnnotationsChangeDetail {
  annotations: readonly WarTextAreaAnnotation[];
}

export interface WarTextAreaAnnotationSelectDetail {
  annotation: WarTextAreaAnnotation;
}

export interface WarTextAreaAnnotationReplyDetail {
  annotationId: string;
  reply: WarTextAreaAnnotationReply;
  annotations: readonly WarTextAreaAnnotation[];
}

export interface WarTextAreaVersionSaveDetail {
  version: WarTextAreaVersion;
  versions: readonly WarTextAreaVersion[];
}

export interface WarTextAreaVersionRestoreDetail {
  version: WarTextAreaVersion;
  previousValue: string;
}

export interface WarTextAreaRemoteChangeDetail {
  change: WarTextAreaRemoteChange;
  value: string;
  previousValue: string;
  selectionStart: number;
  selectionEnd: number;
}

export interface WarTextAreaMentionsChangeDetail {
  mentions: readonly WarTextAreaResolvedMention[];
  ids: readonly string[];
}

export interface WarTextAreaTransformDetail {
  action?: string;
  originalText: string;
  transformedText?: string;
  applied: boolean;
  error?: string;
}

export interface WarTextAreaImportDetail {
  fileName: string;
  size: number;
  encoding: string;
  lineEnding: string;
  warning?: string;
}

export interface WarTextAreaExportDetail {
  fileName: string;
  encoding: string;
  lineEnding: string;
  size: number;
}

export interface WarTextAreaRecentSelectDetail {
  value: string;
}

export interface WarTextAreaRecentClearDetail {
  key: string;
}

export interface WarTextAreaPreviewChangeDetail {
  mode: WarTextAreaPreviewMode;
}

export interface WarTextAreaSmsChangeDetail {
  analysis: WarTextAreaSmsAnalysis;
}

export interface WarTextAreaSendBlockedDetail {
  reason: 'empty-body';
  message: string;
}

export type WarTextAreaReviewChangeDetail = WarTextAreaReviewValue;

export type WarTextAreaNoteChangeDetail = WarTextAreaNoteParts;

export interface WarTextAreaLanguageChangeDetail {
  language: string;
  previousLanguage: string;
}

export interface WarTextAreaTranslationsChangeDetail {
  activeLanguage: string;
  translations: Record<string, string>;
  completedCount: number;
  totalCount: number;
}

export interface WarTextAreaInlineSaveDetail {
  value: string;
  previousValue: string;
}

export interface WarTextAreaInlineCancelDetail {
  value: string;
}

export interface WarTextAreaKeydownDetail {
  key: string;
  code: string;
  action: string | null;
  ctrlKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  metaKey: boolean;
  repeat: boolean;
  isComposing: boolean;
  prevented: boolean;
}

export interface WarTextAreaAnnounceDetail {
  message: string;
  level: WarTextAreaAnnounceLevel;
}

export interface WarTextAreaChangeSummaryDetail {
  summary: string;
  changed: boolean;
}

export interface WarTextAreaPerfDetail {
  metrics: WarTextAreaPerfMetrics;
  overBudget: boolean;
}

export interface WarTextAreaIncrementalUpdateDetail {
  value: string;
  previousValue: string;
  changedStart: number;
  changedEnd: number;
  reusedElements: boolean;
  animated: boolean;
  paused: boolean;
}

export interface WarTextAreaFeatureLoadDetail {
  feature: WarTextAreaLazyFeature;
  status: 'loading' | 'loaded' | 'error';
  error?: string;
}

export interface WarTextAreaErrorDetail {
  source: string;
  message: string;
  recoverable: boolean;
  retryCount: number;
  lastGoodValue: string;
}

export interface WarTextAreaRetryDetail {
  source: string;
  retryCount: number;
  recovered: boolean;
}

export interface WarTextAreaContainerResizeDetail {
  width: number;
  height: number;
  tier: WarTextAreaContainerTier;
  hidden: boolean;
}

export interface WarTextAreaInvalidDetail {
  valid: false;
  errors: readonly string[];
  warnings: readonly string[];
  valueMissing: boolean;
  tooShort: boolean;
  tooLong: boolean;
  patternMismatch: boolean;
  customError: boolean;
  source: 'check' | 'report' | 'submit' | 'input' | 'blur';
}
