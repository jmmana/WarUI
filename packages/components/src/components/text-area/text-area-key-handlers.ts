import { matchSnippetShortcut, normalizeTabBehavior, indentSelectedLines } from './text-area-editing-helpers.js';
import { matchesSendKey } from './text-area-presentation-helpers.js';
import { hasTooltipContent } from './text-area-accessibility.js';
import { resolveEffectiveBoxConfig } from './text-area-layout-sizing.js';
import { getMessage } from './text-area-i18n-messages.js';
import { applyEditedValue } from './text-area-value-commit.js';
import { handleSelectMentionItem } from './text-area-mentions.js';
import { handleInsertExpandedSnippet, handleNavigatePlaceholder } from './text-area-emoji-snippets.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Handle tooltip keys for handleTextareaKeyDown. */
export function handleTooltipKeys(host: WarTextAreaHost, event: KeyboardEvent, emitKey: (action: string | null, prevented: boolean) => void): boolean {

// 0. Tooltip keyboard toggle & dismiss (F1 / Alt+H / Escape)
if ( hasTooltipContent(host) &&
!event.repeat &&
(event.key === 'F1' || (event.altKey && event.key.toLowerCase() === 'h'))
) {
event.preventDefault();
if (host.isTooltipOpen) host.hideTooltip(true);
else host.showTooltip();
emitKey('tooltip', true);
return true;
}
if (event.key === 'Escape' && host.isTooltipOpen) {
event.preventDefault(); host.hideTooltip(true);
emitKey('dismiss', true);
return true;
}
return false;
}

/** Handle history and find keys for handleTextareaKeyDown. */
export function handleHistoryAndFindKeys(host: WarTextAreaHost, event: KeyboardEvent, mod: boolean, emitKey: (action: string | null, prevented: boolean) => void): boolean {

// 1. Undo / Redo keyboard shortcuts
if (mod && !event.altKey && event.key.toLowerCase() === 'z') {
event.preventDefault();
if (event.shiftKey) host.redo();
else host.undo();
emitKey(event.shiftKey ? 'redo' : 'undo', true);
return true;
}
if (event.ctrlKey && !event.metaKey && !event.altKey && event.key.toLowerCase() === 'y') {
event.preventDefault(); host.redo();
emitKey('redo', true);
return true;
}

// 2. Find shortcut when findEnabled
if ( host.findEnabled && mod && !event.altKey && event.key.toLowerCase() === 'f') {
event.preventDefault();
if (!event.repeat) host.openFind(true);
emitKey('find', true);
return true;
}
if ( host.findEnabled && mod && !event.altKey && event.key.toLowerCase() === 'h') {
event.preventDefault();
if (!event.repeat) host.openFind(true);
emitKey('find', true);
return true;
}
return false;
}

/** Handle mention keys for handleTextareaKeyDown. */
export function handleMentionKeys(host: WarTextAreaHost, event: KeyboardEvent): boolean {

// 3. Mentions listbox keyboard navigation
if (host.isMentionOpen && host.mentionResults.length > 0) {
if (event.key === 'ArrowDown') {
event.preventDefault(); host.mentionActiveIndex =
(host.mentionActiveIndex + 1) % host.mentionResults.length;
return true;
}
if (event.key === 'ArrowUp') {
event.preventDefault(); host.mentionActiveIndex =
(host.mentionActiveIndex - 1 + host.mentionResults.length) % host.mentionResults.length;
return true;
}
if (event.key === 'Enter' || event.key === 'Tab') {
event.preventDefault();
const selected = host.mentionResults[host.mentionActiveIndex];
if (selected) handleSelectMentionItem(host, selected);
return true;
}
if (event.key === 'Escape') {
event.preventDefault(); host.isMentionOpen = false; host.mentionResults = []; host.activeMention = undefined;
return true;
}
}
return false;
}

/** Handle smart backspace key for handleTextareaKeyDown. */
export function handleSmartBackspaceKey(host: WarTextAreaHost, event: KeyboardEvent, mod: boolean, textarea: HTMLTextAreaElement): boolean {

if (host.disabled || host.readOnly) return true;

// 4. First-keypress Backspace revert for smart typography
if (
event.key === 'Backspace' &&
!mod &&
!event.altKey && host.pendingTypographyRevert
) {
const rev = host.pendingTypographyRevert;
const expectedEnd = rev.start + rev.replaced.length;
if (
textarea.selectionStart === expectedEnd &&
textarea.selectionEnd === expectedEnd && host.value.slice(rev.start, expectedEnd) === rev.replaced
) {
event.preventDefault(); host.pendingTypographyRevert = undefined;
const nextText = host.value.slice(0, rev.start) +
rev.original + host.value.slice(expectedEnd);
const caret = rev.start + rev.original.length; applyEditedValue(host, nextText, caret, caret, 'typography', {
groupKind: 'discrete',
});
return true;
} host.pendingTypographyRevert = undefined;
}
return false;
}

/** Handle placeholder keys for handleTextareaKeyDown. */
export function handlePlaceholderKeys(host: WarTextAreaHost, event: KeyboardEvent): boolean {

// 5. Snippet placeholder navigation and inline shortcut expansion
if (host.activePlaceholders.length > 0) {
if (event.key === 'Tab') {
event.preventDefault(); handleNavigatePlaceholder(host, event.shiftKey ? -1 : 1);
return true;
}
if (event.key === 'Escape') {
event.preventDefault(); host.activePlaceholders = []; host.activePlaceholderIndex = -1;
return true;
}
}
return false;
}

/** Handle snippet keys for handleTextareaKeyDown. */
export function handleSnippetKeys(host: WarTextAreaHost, event: KeyboardEvent, mod: boolean, textarea: HTMLTextAreaElement): boolean {

if (host.snippets.length > 0) {
// Key-combo shortcut on snippet (e.g. Alt+1, Ctrl+Shift+1)
const comboMatch = host.snippets.find((sn) => {
const sc = sn.shortcut?.trim();
if (!sc || !/^(?:ctrl|alt|meta|shift)\+/i.test(sc)) return false;
const parts = sc.toLowerCase().split('+');
const keyPart = parts.at(-1);
if (!keyPart || event.key.toLowerCase() !== keyPart) return false;
return (
parts.includes('ctrl') === event.ctrlKey &&
parts.includes('alt') === event.altKey &&
parts.includes('meta') === event.metaKey &&
parts.includes('shift') === event.shiftKey
);
});
if (comboMatch) {
event.preventDefault(); handleInsertExpandedSnippet( host, comboMatch,
textarea.selectionStart,
textarea.selectionEnd,
);
return true;
}

// Inline shortcut expansion (e.g. /reply + Tab or Space)
if (
!mod &&
!event.altKey &&
(event.key === 'Tab' || event.key === ' ') &&
textarea.selectionStart === textarea.selectionEnd
) {
const inlineMatch = matchSnippetShortcut( host.value,
textarea.selectionStart, host.snippets,
);
if (inlineMatch) {
event.preventDefault(); handleInsertExpandedSnippet( host, inlineMatch.snippet,
inlineMatch.start,
inlineMatch.end,
);
return true;
}
}
}
return false;
}

/** Handle inline edit keys for handleTextareaKeyDown. */
export function handleInlineEditKeys(host: WarTextAreaHost, event: KeyboardEvent, mod: boolean): boolean {

// 5a. Inline edit Escape / Mod+Enter
if (host.pattern === 'inline' && host.editing) {
if (event.key === 'Escape') {
event.preventDefault(); host.cancelInlineEdit();
return true;
}
if (mod && event.key === 'Enter') {
event.preventDefault(); host.saveInlineEdit();
return true;
}
}

// 5b. Chat / sendOnEnter submission
const box = resolveEffectiveBoxConfig(host);
if (matchesSendKey(event, box.sendMode)) {
event.preventDefault(); host.send(box.sendMode === 'enter' ? 'enter' : 'shortcut');
return true;
}
return false;
}

/** Handle tab indent keys for handleTextareaKeyDown. */
export function handleTabIndentKeys(host: WarTextAreaHost, event: KeyboardEvent, textarea: HTMLTextAreaElement): boolean {
const box = resolveEffectiveBoxConfig(host);

// 6. Tab behavior (`focus` vs `indent`) with Escape to leave
if (normalizeTabBehavior(box.tabBehavior) === 'indent') {
if (event.key === 'Escape' && !host.isTabEscaped) {
event.preventDefault(); host.isTabEscaped = true; host.announce(getMessage(host, 'textAreaTabEscapedHint'));
return true;
}
if (event.key === 'Tab' && !host.isTabEscaped) {
event.preventDefault();
const indented = indentSelectedLines( host.value,
textarea.selectionStart,
textarea.selectionEnd,
'\t',
event.shiftKey,
); applyEditedValue( host, indented.text,
indented.selectionStart,
indented.selectionEnd,
'shortcut',
{ groupKind: 'discrete' },
);
return true;
}
}
return false;
}

export { handleFormattingShortcutKeys, handleListAndTabKeys } from './text-area-key-shortcuts.js';
