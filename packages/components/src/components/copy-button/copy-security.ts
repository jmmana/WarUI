export type { WarCopyFallback, WarCopyPermissionState, WarCopySupportStatus, WarCopyMask, WarCopyItem, ParsedShortcut } from './copy-fallback-modes.js';
export { FALLBACK_MODES, maskValue, detectSecureContext, isInIframe, queryClipboardPermission } from './copy-fallback-modes.js';
export { parseShortcut, formatAriaShortcut, isTypingTarget, matchesShortcut } from './copy-shortcuts.js';
export type { NormalizedCopyItem, WarCopyPersistedSettings } from './copy-items-normalize.js';
export { isNativeCopyConflict, normalizeCopyItems, PERSIST_SCHEMA_VERSION, loadPersistedSettings, savePersistedSettings, clearPersistedSettings } from './copy-items-normalize.js';
