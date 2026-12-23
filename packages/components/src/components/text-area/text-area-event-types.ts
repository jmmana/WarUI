import type { WarTextAreaEventSource } from './text-area-helpers.js';
import type {
  WarTextAreaMentionItem,
  WarTextAreaSnippet,
  WarTextAreaDictationState,
  WarTextAreaSpeakingState,
} from './text-area-editing-helpers.js';
import type {
  WarTextAreaToolbarItem,
  WarTextAreaAttachment,
} from './text-area-presentation-helpers.js';

export interface WarTextAreaInputDetail {
  value: string;
  previousValue: string;
  programmatic: boolean;
  source: WarTextAreaEventSource;
}

export interface WarTextAreaChangeDetail {
  value: string;
  previousValue: string;
  programmatic: boolean;
  source: WarTextAreaEventSource;
}

export interface WarTextAreaFocusDetail {
  value: string;
}

export interface WarTextAreaSelectDetail {
  selectionStart: number;
  selectionEnd: number;
  selectedText: string;
}

export interface WarTextAreaResetDetail {
  value: string;
  previousValue: string;
}

export interface WarTextAreaResizeDetail {
  width: number;
  height: number;
}

export interface WarTextAreaValidateDetail {
  valid: boolean;
  errors: readonly string[];
  warnings: readonly string[];
  dirty: boolean;
  touched: boolean;
  pristine: boolean;
  validating: boolean;
}

export interface WarTextAreaHistoryDetail {
  action: 'undo' | 'redo';
  value: string;
  canUndo: boolean;
  canRedo: boolean;
}

export interface WarTextAreaMentionQueryDetail {
  trigger: string;
  query: string;
}

export interface WarTextAreaMentionSelectDetail {
  trigger: string;
  item: WarTextAreaMentionItem;
  insertedText: string;
  start: number;
  end: number;
  data?: Record<string, unknown>;
}

export interface WarTextAreaEmojiSelectDetail {
  emoji: string;
  name: string;
  shortcode: string;
}

export interface WarTextAreaSnippetInsertDetail {
  snippet: WarTextAreaSnippet;
  placeholderCount: number;
}

export interface WarTextAreaFindDetail {
  query: string;
  count: number;
  currentIndex: number;
}

export interface WarTextAreaReplaceDetail {
  query: string;
  replacement: string;
  count: number;
}

export interface WarTextAreaPasteDetail {
  rawLength: number;
  cleanedLength: number;
  changed: boolean;
  truncated: boolean;
}

export interface WarTextAreaDropDetail {
  kind: 'text' | 'file';
  text: string;
  fileName?: string;
  size?: number;
}

export interface WarTextAreaDictationDetail {
  state: WarTextAreaDictationState;
  transcript?: string;
  error?: string;
}

export interface WarTextAreaSpeakDetail {
  state: WarTextAreaSpeakingState;
}

export interface WarTextAreaClearDetail {
  previousValue: string;
}

export interface WarTextAreaCopyDetail {
  value: string;
  success: boolean;
  error?: string;
}

export interface WarTextAreaFullscreenDetail {
  open: boolean;
}

export interface WarTextAreaToolbarActionDetail {
  id: string;
  item: WarTextAreaToolbarItem;
  position: 'header' | 'footer';
}

export interface WarTextAreaSendDetail {
  value: string;
  attachments: readonly WarTextAreaAttachment[];
  trigger: 'enter' | 'shortcut' | 'button' | 'method';
}

export interface WarTextAreaAttachmentsChangeDetail {
  attachments: readonly WarTextAreaAttachment[];
}

export interface WarTextAreaDraftSaveDetail {
  key: string;
  value: string;
  savedAt: number;
  success: boolean;
  error?: string;
}

export interface WarTextAreaDraftRestoreDetail {
  key: string;
  value: string;
  savedAt: number;
  conflict: boolean;
}

export interface WarTextAreaDraftClearDetail {
  key: string;
}

export interface WarTextAreaSaveRetryDetail {
  value: string;
}

export interface WarTextAreaAttachmentErrorDetail {
  reason: 'max-files' | 'too-large' | 'unsupported-type' | 'upload-failed';
  fileName?: string;
  size?: number;
  limit?: number;
  message: string;
}

export interface WarTextAreaImagePasteDetail {
  attachment: WarTextAreaAttachment;
  mode: 'attachment' | 'inline';
  inlineMarker?: string;
}
