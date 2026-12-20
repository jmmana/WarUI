export type { WarCopyFallback, WarCopyPermissionState, WarCopySupportStatus, WarCopyMask, WarCopyItem, ParsedShortcut } from './copy-fallback-modes.js';
export { FALLBACK_MODES, formatMaskedValue as maskValue, computeSecureContext as detectSecureContext, isInIframe, getQueryClipboardPermission as queryClipboardPermission } from './copy-fallback-modes.js';
export { parseShortcut, formatAriaShortcut, isTypingTarget, getMatchesShortcut as matchesShortcut } from './copy-shortcuts.js';
export type { NormalizedCopyItem, WarCopyPersistedSettings } from './copy-items-normalize.js';
export { isNativeCopyConflict, getNormalizeCopyItems as normalizeCopyItems, PERSIST_SCHEMA_VERSION, loadPersistedSettings, applyPersistedSettingsSave as savePersistedSettings, applyPersistedSettingsClear as clearPersistedSettings } from './copy-items-normalize.js';
