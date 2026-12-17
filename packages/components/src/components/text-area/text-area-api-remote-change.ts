import type { WarTextAreaRemoteChange } from './text-area-collab-types.js';
import { applyRemoteEditToText } from './text-area-collab-remote.js';
import { getReconciledMentionTokens } from './text-area-editing-mentions.js';
import { getReconciledAnnotations } from './text-area-collab-drafts-annotations.js';
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-argument */

/** The component instance; its private members are read here. */
type Host = HTMLElement & Record<string, any>;

/** Announces a remote edit, at most once every 1.2 seconds. */
function announceRemoteChange(h: Host, change: WarTextAreaRemoteChange): void {
  const now = h.now();
  if (now - h.lastRemoteAnnounceAt > 1200) {
    h.lastRemoteAnnounceAt = now;
    h.announce(
      change.author
        ? h.t('textAreaRemoteEditedBy', { author: change.author })
        : h.t('textAreaRemoteUpdated'),
    );
  }
}

/** Applies a change made by a remote collaborator and reports whether it was applied. */
export function applyRemoteChange(h: Host, change: WarTextAreaRemoteChange): boolean {
  if (!change || typeof change !== 'object') return false;
  const previous = h.value;
  const ta = h.textareaElement;
  const curStart = ta ? ta.selectionStart : (h.selectionStart ?? previous.length);
  const curEnd = ta ? ta.selectionEnd : (h.selectionEnd ?? curStart);

  const applied = applyRemoteEditToText(previous, curStart, curEnd, change);
  h.pendingInternalValue = applied.value;
  h.value = applied.value;
  h.committedValue = applied.value;
  h.selectionStart = applied.selectionStart;
  h.selectionEnd = applied.selectionEnd;
  h.savedSelection = {
    start: applied.selectionStart,
    end: applied.selectionEnd,
  };
  h.mentionTokens = getReconciledMentionTokens(
    h.mentionTokens,
    applied.value,
  );
  h.annotations = getReconciledAnnotations(
    h.annotations,
    previous,
    applied.value,
  );

  if (ta) {
    ta.value = applied.value;
    h.applySelectionToElement(applied.selectionStart, applied.selectionEnd);
  }
  h.syncFormValue();
  h.syncHostFlags();
  if (h.resolveEffectiveBoxConfig().autoGrow) h.syncAutoGrow();
  h.emitMentionsIfChanged();

  announceRemoteChange(h, change);

  h.emit('text-area-remote-change', {
    change,
    value: applied.value,
    previousValue: previous,
    selectionStart: applied.selectionStart,
    selectionEnd: applied.selectionEnd,
  });
  return true;
}
