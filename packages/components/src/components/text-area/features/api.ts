/** api: optional public methods of the text area (versions, annotations, export, reports); loaded on first use. */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-argument */

import { DEFAULT_MAX_VERSIONS, applyRemoteEditToText, getTextBytes, getNormalizedLineEndings, getReconciledAnnotations, getVersionsWithinLimit, type WarTextAreaAnnotation, type WarTextAreaFileEncoding, type WarTextAreaLineEnding, type WarTextAreaRemoteChange, type WarTextAreaVersion } from '../text-area-collaboration-helpers.js';
import { createKeyboardAlternatives, getChangesOverTimeSummary, type WarTextAreaKeyboardAlternative } from '../text-area-a11y-helpers.js';
import { getFormattingShortcutDocs, getNormalizedMentionTriggers, getReconciledMentionTokens, type WarTextAreaShortcutDoc } from '../text-area-editing-helpers.js';
import { getClampedSelectionIndex, getPositiveLimit, getNormalizedResize } from '../text-area-helpers.js';
import { resolveSendOnEnter, resolveToolbarItems } from '../text-area-presentation-helpers.js';

/** The component instance; its private members are read here. */
type Host = HTMLElement & Record<string, any>;

export function getItemState(h: Host): {
    name: string;
    value: string;
    role: string;
    position: number | undefined;
    size: number | undefined;
    activeLine: number;
    lineCount: number;
    disabled: boolean;
    readonly: boolean;
    invalid: boolean;
  } {
  const parsePos = (attr: string): number | undefined => {
    const raw = Number(h.getAttribute(attr));
    return Number.isInteger(raw) && raw > 0 ? raw : undefined;
  };
  const items = h.getLineItems();
  const active = items.find((it: any) => it.active);
  const hasMention =
    getNormalizedMentionTriggers(h.triggers, h.mentions.length > 0).length >
    0;
  return {
    name: h.accessibleName,
    value: h.value,
    role: hasMention ? 'combobox' : 'textbox',
    position: parsePos('aria-posinset') ?? active?.position,
    size: parsePos('aria-setsize') ?? items.length,
    activeLine: active?.lineNumber ?? 1,
    lineCount: items.length,
    disabled: h.isEffectivelyDisabled,
    readonly: h.readOnly,
    invalid: h.computeValidationState().visibleErrors.length > 0,
  };
}

export function getShortcutReference(h: Host): readonly WarTextAreaShortcutDoc[] {
  const docs = [...getFormattingShortcutDocs()];
  const sendMode = resolveSendOnEnter(
    h.sendOnEnter,
    h.pattern === 'chat',
  );
  if (sendMode !== 'none') {
    docs.push({
      keys:
        sendMode === 'enter'
          ? 'Enter (Shift+Enter for new line)'
          : sendMode === 'shift-enter'
            ? 'Shift+Enter'
            : sendMode === 'ctrl-enter'
              ? 'Ctrl+Enter'
              : sendMode === 'meta-enter'
                ? 'Cmd+Enter'
                : 'Ctrl/Cmd+Enter',
      action: h.t('textAreaSendButton'),
    });
  }
  return docs;
}

export function getChangesDescription(h: Host, options: { announce?: boolean } = {}): string {
  const current = h.captureChangeSnapshot();
  const baseline = h.changeBaseline ?? current;
  const { summary, changed } = getChangesOverTimeSummary(
    baseline,
    current,
    h.accessibleName,
  );
  const resolvedSummary = changed ? summary : h.t('textAreaNoChanges');
  h.changeBaseline = current;
  h.changeSummary = resolvedSummary;
  h.emit('text-area-change-summary', {
    summary: resolvedSummary,
    changed,
  });
  if (options.announce !== false && h.announceLevel !== 'off') {
    h.announce(resolvedSummary);
  }
  return resolvedSummary;
}

export function getEventOrderReference(): readonly string[] {
  return [
    'war-text-area-focus',
    'war-text-area-input',
    'war-text-area-select',
    'war-text-area-change',
    'war-text-area-blur',
    'war-text-area-validate',
    'war-text-area-invalid',
  ];
}

export function createVersion(h: Host, label?: string, author?: string): WarTextAreaVersion {
  const version: WarTextAreaVersion = {
    id: `ver-${h.now()}-${h.versions.length + 1}`,
    value: h.value,
    ...(label ? { label } : {}),
    ...(author ? { author } : {}),
    timestamp: h.now(),
  };
  const limit = getPositiveLimit(h.maxVersions) ?? DEFAULT_MAX_VERSIONS;
  h.versions = getVersionsWithinLimit([...h.versions, version], limit);
  h.selectedVersionId = version.id;
  h.emit('text-area-version-save', {
    version,
    versions: [...h.versions],
  });
  return version;
}

export function restoreVersion(h: Host, versionId: string): boolean {
  const target = h.versions.find((v: WarTextAreaVersion) => v.id === versionId);
  if (!target) return false;
  const previousValue = h.value;
  if (!h.controlled) {
    h.commitEditedValue(
      target.value,
      target.value.length,
      target.value.length,
      'programmatic',
      { groupKind: 'discrete' },
    );
  } else {
    h.setValue(target.value);
  }
  h.announce(h.t('textAreaVersionRestored'));
  h.emit('text-area-version-restore', {
    version: target,
    previousValue,
  });
  return true;
}

export function createAnnotation(h: Host, input: { start?: number; end?: number; body: string; author?: string; id?: string;
  }): WarTextAreaAnnotation | undefined {
  const body = input.body.trim();
  if (!body) return undefined;
  const activeRange = h.getActiveSelectionRange();
  const rawStart = input.start ?? activeRange.start;
  const rawEnd = input.end ?? activeRange.end;
  const start = getClampedSelectionIndex(rawStart, h.value.length);
  const end = Math.max(start, getClampedSelectionIndex(rawEnd, h.value.length));
  const quote = h.value.slice(start, end);
  const annotation: WarTextAreaAnnotation = {
    id: input.id ?? `ann-${h.now()}-${h.annotations.length + 1}`,
    start,
    end,
    quote,
    author: input.author,
    body,
    createdAt: h.now(),
    resolved: false,
    replies: [],
  };
  h.annotations = [...h.annotations, annotation];
  h.activeAnnotationId = annotation.id;
  h.annotationComposerOpen = false;
  h.annotationComposerText = '';
  h.announce(h.t('textAreaAnnotationAdded'));
  h.emit(
    'text-area-annotations-change',
    { annotations: [...h.annotations] },
  );
  return annotation;
}

export function getKeyboardAlternatives(h: Host): readonly WarTextAreaKeyboardAlternative[] {
  const box = h.resolveEffectiveBoxConfig();
  const toolbarItems = resolveToolbarItems(h.toolbar, h.toolbarPosition);
  return createKeyboardAlternatives({
    resizeEnabled: getNormalizedResize(h.resize) !== 'none',
    attachable: box.attachable,
    dropText: h.dropText,
    hasTooltip: Boolean(h.tooltip.trim()),
    clearable: h.clearable,
    copyButton: box.copyButton,
    fullscreenEnabled: h.fullscreen,
    hasToolbar:
      toolbarItems.headerItems.length > 0 ||
      toolbarItems.footerItems.length > 0 ||
      h.historyControls ||
      h.emojiPicker ||
      h.snippets.length > 0 ||
      h.findEnabled,
    hasSnippets: h.snippets.length > 0,
  });
}

export function handleExportFile(h: Host, options?: { fileName?: string; encoding?: WarTextAreaFileEncoding; lineEnding?: WarTextAreaLineEnding; mimeType?: string;
  }): {
    ok: boolean;
    fileName: string;
    encoding: WarTextAreaFileEncoding;
    lineEnding: WarTextAreaLineEnding;
    size: number;
    content: string;
    error?: string;
  } {
  const encoding =
    options?.encoding ?? h.selectedEncoding ?? h.defaultEncoding;
  const lineEnding =
    options?.lineEnding ?? h.selectedLineEnding ?? h.defaultLineEnding;
  const fileName =
    options?.fileName?.trim() ||
    `${h.name?.trim() || 'notes'}.txt`;
  const content = getNormalizedLineEndings(h.value, lineEnding);
  const bytes = getTextBytes(content, encoding);
  const mimeType = options?.mimeType || `text/plain;charset=${encoding}`;

  try {
    if (
      typeof Blob !== 'undefined' &&
      typeof URL !== 'undefined' &&
      typeof URL.createObjectURL === 'function'
    ) {
      const blob = new Blob([bytes as unknown as BlobPart], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const anchor = h.ownerDocument.createElement('a');
      anchor.href = url;
      anchor.download = fileName;
      anchor.style.display = 'none';
      h.ownerDocument.body.append(anchor);
      anchor.click();
      anchor.remove();
      if (typeof URL.revokeObjectURL === 'function') {
        URL.revokeObjectURL(url);
      }
    }
    h.announce(h.t('textAreaExportSuccess', { name: fileName }));
    h.emit('text-area-export', {
      fileName,
      encoding,
      lineEnding,
      size: bytes.byteLength,
    });
    return {
      ok: true,
      fileName,
      encoding,
      lineEnding,
      size: bytes.byteLength,
      content,
    };
  } catch (err) {
    const msg =
      err instanceof Error && err.message
        ? err.message
        : h.t('textAreaExportError');
    h.announce(msg);
    return {
      ok: false,
      fileName,
      encoding,
      lineEnding,
      size: bytes.byteLength,
      content,
      error: msg,
    };
  }
}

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

  const now = h.now();
  if (now - h.lastRemoteAnnounceAt > 1200) {
    h.lastRemoteAnnounceAt = now;
    h.announce(
      change.author
        ? h.t('textAreaRemoteEditedBy', { author: change.author })
        : h.t('textAreaRemoteUpdated'),
    );
  }

  h.emit('text-area-remote-change', {
    change,
    value: applied.value,
    previousValue: previous,
    selectionStart: applied.selectionStart,
    selectionEnd: applied.selectionEnd,
  });
  return true;
}

export { getChangesDescription as describeChanges };

export { createVersion as saveVersion };

export { createAnnotation as addAnnotation };

export { handleExportFile as exportFile };
