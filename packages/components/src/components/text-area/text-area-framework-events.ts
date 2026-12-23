import type {
  WarTextAreaChangeDetail,
  WarTextAreaInputDetail,
  WarTextAreaFocusDetail,
  WarTextAreaSelectDetail,
  WarTextAreaResetDetail,
  WarTextAreaResizeDetail,
  WarTextAreaValidateDetail,
  WarTextAreaInvalidDetail,
  WarTextAreaHistoryDetail,
  WarTextAreaMentionQueryDetail,
  WarTextAreaMentionSelectDetail,
  WarTextAreaEmojiSelectDetail,
  WarTextAreaSnippetInsertDetail,
  WarTextAreaFindDetail,
  WarTextAreaReplaceDetail,
  WarTextAreaPasteDetail,
  WarTextAreaDropDetail,
  WarTextAreaDictationDetail,
  WarTextAreaSpeakDetail,
  WarTextAreaClearDetail,
  WarTextAreaCopyDetail,
  WarTextAreaFullscreenDetail,
  WarTextAreaToolbarActionDetail,
  WarTextAreaSendDetail,
  WarTextAreaAttachmentsChangeDetail,
  WarTextAreaDraftSaveDetail,
  WarTextAreaDraftRestoreDetail,
  WarTextAreaDraftClearDetail,
  WarTextAreaSaveRetryDetail,
  WarTextAreaAttachmentErrorDetail,
  WarTextAreaImagePasteDetail,
  WarTextAreaAnnotationsChangeDetail,
  WarTextAreaAnnotationSelectDetail,
  WarTextAreaAnnotationReplyDetail,
  WarTextAreaVersionSaveDetail,
  WarTextAreaVersionRestoreDetail,
  WarTextAreaRemoteChangeDetail,
  WarTextAreaMentionsChangeDetail,
  WarTextAreaTransformDetail,
  WarTextAreaImportDetail,
  WarTextAreaExportDetail,
  WarTextAreaRecentSelectDetail,
  WarTextAreaRecentClearDetail,
  WarTextAreaPreviewChangeDetail,
  WarTextAreaSmsChangeDetail,
  WarTextAreaSendBlockedDetail,
  WarTextAreaReviewChangeDetail,
  WarTextAreaNoteChangeDetail,
  WarTextAreaLanguageChangeDetail,
  WarTextAreaTranslationsChangeDetail,
  WarTextAreaInlineSaveDetail,
  WarTextAreaInlineCancelDetail,
  WarTextAreaKeydownDetail,
  WarTextAreaAnnounceDetail,
  WarTextAreaChangeSummaryDetail,
  WarTextAreaLocaleChangeDetail,
  WarTextAreaPerfDetail,
  WarTextAreaIncrementalUpdateDetail,
  WarTextAreaFeatureLoadDetail,
  WarTextAreaErrorDetail,
  WarTextAreaRetryDetail,
  WarTextAreaContainerResizeDetail,
} from './war-text-area.js';

// ---------------------------------------------------------------------------
// F08 — Typed API, Slots & Event Map
// ---------------------------------------------------------------------------

export const TEXT_AREA_SLOTS = /* @__PURE__ */ Object.freeze([
  'label',
  'tooltip',
  'empty',
  'prefix',
  'suffix',
  'header',
  'footer',
  'actions',
] as const);

export type WarTextAreaSlotName = (typeof TEXT_AREA_SLOTS)[number];

/** Every custom event fired by `WarTextArea` with its typed `CustomEvent<Detail>`. */
export interface WarTextAreaEventMap {
  'war-change': CustomEvent<WarTextAreaChangeDetail>;
  'war-text-area-input': CustomEvent<WarTextAreaInputDetail>;
  'war-text-area-change': CustomEvent<WarTextAreaChangeDetail>;
  'war-text-area-focus': CustomEvent<WarTextAreaFocusDetail>;
  'war-text-area-blur': CustomEvent<WarTextAreaFocusDetail>;
  'war-text-area-select': CustomEvent<WarTextAreaSelectDetail>;
  'war-text-area-reset': CustomEvent<WarTextAreaResetDetail>;
  'war-text-area-resize': CustomEvent<WarTextAreaResizeDetail>;
  'war-text-area-validate': CustomEvent<WarTextAreaValidateDetail>;
  'war-text-area-invalid': CustomEvent<WarTextAreaInvalidDetail>;
  'war-text-area-history': CustomEvent<WarTextAreaHistoryDetail>;
  'war-text-area-mention-query': CustomEvent<WarTextAreaMentionQueryDetail>;
  'war-text-area-mention-select': CustomEvent<WarTextAreaMentionSelectDetail>;
  'war-text-area-emoji-select': CustomEvent<WarTextAreaEmojiSelectDetail>;
  'war-text-area-snippet-insert': CustomEvent<WarTextAreaSnippetInsertDetail>;
  'war-text-area-find': CustomEvent<WarTextAreaFindDetail>;
  'war-text-area-replace': CustomEvent<WarTextAreaReplaceDetail>;
  'war-text-area-paste': CustomEvent<WarTextAreaPasteDetail>;
  'war-text-area-drop': CustomEvent<WarTextAreaDropDetail>;
  'war-text-area-dictation': CustomEvent<WarTextAreaDictationDetail>;
  'war-text-area-speak': CustomEvent<WarTextAreaSpeakDetail>;
  'war-text-area-clear': CustomEvent<WarTextAreaClearDetail>;
  'war-text-area-copy': CustomEvent<WarTextAreaCopyDetail>;
  'war-text-area-fullscreen': CustomEvent<WarTextAreaFullscreenDetail>;
  'war-text-area-toolbar-action': CustomEvent<WarTextAreaToolbarActionDetail>;
  'war-text-area-send': CustomEvent<WarTextAreaSendDetail>;
  'war-text-area-attachments-change': CustomEvent<WarTextAreaAttachmentsChangeDetail>;
  'war-text-area-draft-save': CustomEvent<WarTextAreaDraftSaveDetail>;
  'war-text-area-draft-restore': CustomEvent<WarTextAreaDraftRestoreDetail>;
  'war-text-area-draft-clear': CustomEvent<WarTextAreaDraftClearDetail>;
  'war-text-area-save-retry': CustomEvent<WarTextAreaSaveRetryDetail>;
  'war-text-area-attachment-error': CustomEvent<WarTextAreaAttachmentErrorDetail>;
  'war-text-area-image-paste': CustomEvent<WarTextAreaImagePasteDetail>;
  'war-text-area-annotations-change': CustomEvent<WarTextAreaAnnotationsChangeDetail>;
  'war-text-area-annotation-select': CustomEvent<WarTextAreaAnnotationSelectDetail>;
  'war-text-area-annotation-reply': CustomEvent<WarTextAreaAnnotationReplyDetail>;
  'war-text-area-version-save': CustomEvent<WarTextAreaVersionSaveDetail>;
  'war-text-area-version-restore': CustomEvent<WarTextAreaVersionRestoreDetail>;
  'war-text-area-remote-change': CustomEvent<WarTextAreaRemoteChangeDetail>;
  'war-text-area-mentions-change': CustomEvent<WarTextAreaMentionsChangeDetail>;
  'war-text-area-transform': CustomEvent<WarTextAreaTransformDetail>;
  'war-text-area-import': CustomEvent<WarTextAreaImportDetail>;
  'war-text-area-export': CustomEvent<WarTextAreaExportDetail>;
  'war-text-area-recent-select': CustomEvent<WarTextAreaRecentSelectDetail>;
  'war-text-area-recent-clear': CustomEvent<WarTextAreaRecentClearDetail>;
  'war-text-area-preview-change': CustomEvent<WarTextAreaPreviewChangeDetail>;
  'war-text-area-sms-change': CustomEvent<WarTextAreaSmsChangeDetail>;
  'war-text-area-send-blocked': CustomEvent<WarTextAreaSendBlockedDetail>;
  'war-text-area-review-change': CustomEvent<WarTextAreaReviewChangeDetail>;
  'war-text-area-note-change': CustomEvent<WarTextAreaNoteChangeDetail>;
  'war-text-area-language-change': CustomEvent<WarTextAreaLanguageChangeDetail>;
  'war-text-area-translations-change': CustomEvent<WarTextAreaTranslationsChangeDetail>;
  'war-text-area-inline-save': CustomEvent<WarTextAreaInlineSaveDetail>;
  'war-text-area-inline-cancel': CustomEvent<WarTextAreaInlineCancelDetail>;
  'war-text-area-keydown': CustomEvent<WarTextAreaKeydownDetail>;
  'war-text-area-announce': CustomEvent<WarTextAreaAnnounceDetail>;
  'war-text-area-change-summary': CustomEvent<WarTextAreaChangeSummaryDetail>;
  'war-text-area-localechange': CustomEvent<WarTextAreaLocaleChangeDetail>;
  'war-text-area-perf': CustomEvent<WarTextAreaPerfDetail>;
  'war-text-area-incremental-update': CustomEvent<WarTextAreaIncrementalUpdateDetail>;
  'war-text-area-feature-load': CustomEvent<WarTextAreaFeatureLoadDetail>;
  'war-text-area-error': CustomEvent<WarTextAreaErrorDetail>;
  'war-text-area-retry': CustomEvent<WarTextAreaRetryDetail>;
  'war-text-area-container-resize': CustomEvent<WarTextAreaContainerResizeDetail>;
}

export type WarTextAreaEventName = keyof WarTextAreaEventMap;

export type WarTextAreaEventDetail<K extends WarTextAreaEventName> =
  WarTextAreaEventMap[K] extends CustomEvent<infer TDetail> ? TDetail : never;

/** Event names in canonical order for generic listeners, tooling, and documentation. */
export const textAreaEventNames: readonly WarTextAreaEventName[] =
  /* @__PURE__ */ Object.freeze([
    'war-change',
    'war-text-area-input',
    'war-text-area-change',
    'war-text-area-focus',
    'war-text-area-blur',
    'war-text-area-select',
    'war-text-area-reset',
    'war-text-area-resize',
    'war-text-area-validate',
    'war-text-area-invalid',
    'war-text-area-history',
    'war-text-area-mention-query',
    'war-text-area-mention-select',
    'war-text-area-emoji-select',
    'war-text-area-snippet-insert',
    'war-text-area-find',
    'war-text-area-replace',
    'war-text-area-paste',
    'war-text-area-drop',
    'war-text-area-dictation',
    'war-text-area-speak',
    'war-text-area-clear',
    'war-text-area-copy',
    'war-text-area-fullscreen',
    'war-text-area-toolbar-action',
    'war-text-area-send',
    'war-text-area-attachments-change',
    'war-text-area-draft-save',
    'war-text-area-draft-restore',
    'war-text-area-draft-clear',
    'war-text-area-save-retry',
    'war-text-area-attachment-error',
    'war-text-area-image-paste',
    'war-text-area-annotations-change',
    'war-text-area-annotation-select',
    'war-text-area-annotation-reply',
    'war-text-area-version-save',
    'war-text-area-version-restore',
    'war-text-area-remote-change',
    'war-text-area-mentions-change',
    'war-text-area-transform',
    'war-text-area-import',
    'war-text-area-export',
    'war-text-area-recent-select',
    'war-text-area-recent-clear',
    'war-text-area-preview-change',
    'war-text-area-sms-change',
    'war-text-area-send-blocked',
    'war-text-area-review-change',
    'war-text-area-note-change',
    'war-text-area-language-change',
    'war-text-area-translations-change',
    'war-text-area-inline-save',
    'war-text-area-inline-cancel',
    'war-text-area-keydown',
    'war-text-area-announce',
    'war-text-area-change-summary',
    'war-text-area-localechange',
    'war-text-area-perf',
    'war-text-area-incremental-update',
    'war-text-area-feature-load',
    'war-text-area-error',
    'war-text-area-retry',
    'war-text-area-container-resize',
  ]);

/** Subscribes to any `WarTextArea` event with typed `CustomEvent<Detail>` inference. */
export function createTextAreaListener<K extends WarTextAreaEventName>(
  element: EventTarget,
  name: K,
  listener: (event: WarTextAreaEventMap[K]) => void,
  options?: AddEventListenerOptions,
): () => void {
  const handler = (event: Event): void => {
    listener(event as WarTextAreaEventMap[K]);
  };
  element.addEventListener(name, handler, options);
  return () => element.removeEventListener(name, handler, options);
}

export { createTextAreaListener as listenTextArea };
