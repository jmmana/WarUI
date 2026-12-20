import type { WarTextAreaKeydownDetail } from './text-area-feature-event-types.js';

import type { WarTextAreaHost } from './text-area-host.js';
import { handleTooltipKeys, handleHistoryAndFindKeys, handleMentionKeys, handleSmartBackspaceKey, handlePlaceholderKeys, handleSnippetKeys, handleInlineEditKeys, handleTabIndentKeys } from './text-area-key-handlers.js';
import { handleFormattingShortcutKeys, handleListAndTabKeys } from './text-area-key-shortcuts.js';

/** Handle textarea key down for the text area. */
export function handleTextareaKeyDown( host: WarTextAreaHost, event: KeyboardEvent, ): void {
if (host.isComposing || event.isComposing || event.keyCode === 229) { host.emit<WarTextAreaKeydownDetail>('text-area-keydown', {
key: event.key,
code: event.code,
action: null,
ctrlKey: event.ctrlKey,
altKey: event.altKey,
shiftKey: event.shiftKey,
metaKey: event.metaKey,
repeat: event.repeat,
isComposing: true,
prevented: false,
});
return;
}
const textarea = event.target as HTMLTextAreaElement;
const mod = event.ctrlKey || event.metaKey;
const emitKey = (action: string | null, prevented: boolean): void => { host.emit<WarTextAreaKeydownDetail>('text-area-keydown', {
key: event.key,
code: event.code,
action,
ctrlKey: event.ctrlKey,
altKey: event.altKey,
shiftKey: event.shiftKey,
metaKey: event.metaKey,
repeat: event.repeat,
isComposing: false,
prevented,
});
};
if (handleTooltipKeys(host, event, emitKey)) return;
if (handleHistoryAndFindKeys(host, event, mod, emitKey)) return;
if (handleMentionKeys(host, event)) return;
if (handleSmartBackspaceKey(host, event, mod, textarea)) return;
if (handlePlaceholderKeys(host, event)) return;
if (handleSnippetKeys(host, event, mod, textarea)) return;
if (handleInlineEditKeys(host, event, mod)) return;
if (handleTabIndentKeys(host, event, textarea)) return;
if (handleFormattingShortcutKeys(host, event, mod, textarea)) return;
handleListAndTabKeys(host, event, textarea, mod, emitKey);

  }
