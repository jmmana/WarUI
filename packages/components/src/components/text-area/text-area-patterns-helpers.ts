export {
  BUILTIN_TEXT_AREA_PATTERNS,
  isBuiltinPattern,
  resolveSubmitAs as normalizeSubmitAs,
} from './text-area-patterns-types.js';
export type {
  WarTextAreaPattern,
  WarTextAreaSubmitAs,
  WarTextAreaPreviewMode,
  WarTextAreaPromptItem,
  WarTextAreaPromptStatus,
  WarTextAreaSmsRules,
  WarTextAreaSmsAnalysis,
  WarTextAreaReviewValue,
  WarTextAreaNoteRules,
  WarTextAreaNoteParts,
  WarTextAreaLanguageItem,
  WarTextAreaBioSegment,
  WarTextAreaDebugState,
} from './text-area-patterns-types.js';
export {
  isSafePreviewUrl,
  resolvePreviewContent as sanitizePreviewContent,
} from './text-area-patterns-preview-sanitize.js';
export { renderSafeMarkdownPreview } from './text-area-patterns-markdown.js';
export {
  computeTicketPrompts as evaluateTicketPrompts,
  DEFAULT_GSM7_BASIC,
  DEFAULT_GSM7_EXTENDED,
  DEFAULT_SMS_RULES,
  getAnalyzeSmsText as analyzeSmsText,
} from './text-area-patterns-ticket-rules.js';
export {
  formatQuotedEmailReply,
  formatEmailSignatureBlock,
  getExtractEmailBodyWithoutSignature as extractEmailBodyWithoutSignature,
  computeNoteParts as deriveNoteParts,
} from './text-area-patterns-email-note.js';
export {
  isRtlLanguageCode,
  resolveLanguageItems as normalizeLanguageItems,
  parseBioSegments,
} from './text-area-patterns-language-bio.js';
export {
  applySimulatedTextAreaType, applySimulatedTextAreaType as simulateTextAreaType,
  applySimulatedTextAreaPaste, applySimulatedTextAreaPaste as simulateTextAreaPaste,
  getTextAreaDebugState,
  handleTextAreaStateAssertion, handleTextAreaStateAssertion as assertTextAreaState,
} from './text-area-patterns-testing.js';
export type {
  WarTextAreaSimulateOptions,
  WarTextAreaTestableElement,
} from './text-area-patterns-testing.js';
