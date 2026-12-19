import {
  html,
  nothing,
  type PropertyDeclarations,
  type PropertyValues,
} from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import {
  activeMarks,
  blockingMark,
  insertFragment,
  isMarkActive,
  markValues,
} from './rte-commands.js';
import {
  RichTextCore,
  RichTextLoadError,
  parseContent,
  type RichTextCoreOptions,
} from './rte-core.js';
import {
  docEquals,
  docHash,
  normalizeDoc,
  resolveAttrs,
  textContent,
  tokensOf,
} from './rte-doc.js';
import {
  fromHTML,
  fromJSON,
  fromMarkdown,
  migrateDocument,
  parseHTML,
  toEnvelope,
  toHTML,
  toJSONString,
  toMarkdown,
} from './rte-serialize.js';
import {
  attrStr,
  createSchema,
  richTextFullSpec,
  richTextHeadlineSpec,
  richTextMinimalSpec,
  richTextSchema,
  type RichTextSchema,
} from './rte-schema.js';
import {
  nearestTextPos,
  selRange,
  textSel,
  type RichTextSelection,
} from './rte-state.js';
import {
  bindingMatches,
  detectPlatform,
  resolveKeymap,
  resolveTags,
  richTextToolbarLabels,
  normalizeColor,
  parseSize,
  richTextDefaultSizes,
  type RichTextSizeConfig,
  richTextDefaultFonts,
  richTextDefaultHighlightPalette,
  richTextDefaultTextPalette,
  richTextValueAttr,
  type RichTextPaletteEntry,
} from './rte-marks.js';
import type { ToolbarContext } from './features/toolbar.js';
import { richTextStyles } from './rte-styles.js';
import {
  domToPos,
  posToDom,
  renderInto,
  type RichTextViewMap,
} from './rte-view.js';
import type {
  WarRichTextEditorAppendTransaction,
  WarRichTextEditorAttrIssue,
  WarRichTextEditorAttrPolicy,
  WarRichTextEditorBookmark,
  WarRichTextEditorChange,
  WarRichTextEditorCommands,
  WarRichTextEditorEnvelope,
  WarRichTextEditorFilter,
  WarRichTextEditorLossyReport,
  WarRichTextEditorMarkOptions,
  WarRichTextEditorMarkStates,
  WarRichTextEditorMarkState,
  WarRichTextEditorPlatform,
  WarRichTextEditorMigration,
  WarRichTextEditorMigrationReport,
  WarRichTextEditorMark,
  WarRichTextEditorNode,
  WarRichTextEditorNormalizationReport,
  WarRichTextEditorNormalizer,
  WarRichTextEditorOrigin,
  WarRichTextEditorRange,
  WarRichTextEditorRejection,
  WarRichTextEditorSchema,
  WarRichTextEditorSchemaSpec,
  WarRichTextEditorSelection,
  WarRichTextEditorState,
  WarRichTextEditorTemplateResult,
  WarRichTextEditorTrackedPosition,
  WarRichTextEditorTransaction,
} from './rte-public.js';
import { defineFeatures } from '../../base/features.js';

import type { WarRichTextEditor } from './war-rich-text-editor.js';
import { type RichTextEditorHost } from './rte-editor-host.js';
import { getRichTextEditorInternals } from './rte-editor-internals.js';
import { redo, undo } from './rte-editor-commands.js';
import { applyDomSelection, renderEditorView } from './rte-editor-dom-sync.js';
import { moveCaret, paste, setSelection } from './rte-editor-selection.js';
import { runEditorCommand } from './rte-editor-values.js';

/** Handles handleBeforeInput for WarRichTextEditor. */
/** Executes the core editing command corresponding to a DOM `beforeinput` inputType. */
function dispatchBeforeInputType(host: RichTextEditorHost, core: RichTextCore, type: string, event: InputEvent): void {
  switch (type) {
    case 'insertText':
    case 'insertReplacementText':
      core.insertText(event.data ?? '', 'user');
      break;
    case 'insertParagraph':
      core.runAsUser('splitBlock');
      break;
    case 'insertLineBreak':
      core.runAsUser('insertContent', { type: 'hard_break' });
      break;
    case 'deleteContentBackward':
    case 'deleteWordBackward':
      core.runAsUser('deleteBackward', host.atomBackspace === 'select');
      break;
    case 'deleteContentForward':
    case 'deleteWordForward':
      core.runAsUser('deleteForward');
      break;
    case 'deleteByCut':
    case 'deleteByDrag':
      core.runAsUser('deleteSelection');
      break;
    case 'historyUndo':
      host.undo();
      break;
    case 'historyRedo':
      host.redo();
      break;
    case 'formatBold':
      core.runAsUser('toggleMark', 'bold');
      break;
    case 'formatItalic':
      core.runAsUser('toggleMark', 'italic');
      break;
    case 'formatUnderline':
      core.runAsUser('toggleMark', 'underline');
      break;
    default:
      break;
  }

}

/** Executes handleBeforeInput. */
export function handleBeforeInput(host: RichTextEditorHost, event: InputEvent): void {
  const core = host.core;
  const type = event.inputType;
  if (type === 'insertCompositionText') return;
  event.preventDefault();
  if (!core.editable) {
    core.emit('rejected', {
      reason: host.disabled ? 'disabled' : 'readonly',
      origin: 'user',
    });
    return;
  }
  dispatchBeforeInputType(host, core, type, event);
}

/** Handles handleEditorKeyDown for WarRichTextEditor. */
export function handleEditorKeyDown(host: RichTextEditorHost, event: KeyboardEvent): void {
  const core = host.core;
  const mod = event.ctrlKey || event.metaKey;
  const key = event.key.toLowerCase();
  if (mod && key === 'a') {
    event.preventDefault();
    core.setSelection({ type: 'all' }, 'user');
    return;
  }
  if (mod && key === 'z') {
    event.preventDefault();
    if (event.shiftKey) host.redo();
    else host.undo();
    return;
  }
  if (mod && key === 'y') {
    event.preventDefault();
    host.redo();
    return;
  }
  if (core.editable) {
    const platform = host.platform ?? detectPlatform();
    for (const [name, binding] of Object.entries(host.effectiveKeymap)) {
      if (!bindingMatches(event, binding, platform)) continue;
      event.preventDefault();
      runEditorCommand(host, name);
      return;
    }
  }
  if (
    (event.key === 'ArrowLeft' || event.key === 'ArrowRight') &&
    !event.shiftKey &&
    !mod
  ) {
    if (host.moveCaret(event.key === 'ArrowLeft' ? -1 : 1))
      event.preventDefault();
  }

}

/** Handles handleCompositionStart for WarRichTextEditor. */
export function handleCompositionStart(host: RichTextEditorHost): void {
  const internals = getRichTextEditorInternals(host);
  internals.compositionSel = host.core.state.selection;
  internals.compositionMarks = host.core.state.storedMarks;
  host.core.compositionStart();

}

/** Handles handleCompositionEnd for WarRichTextEditor. */
export function handleCompositionEnd(host: RichTextEditorHost, event: CompositionEvent): void {
  const internals = getRichTextEditorInternals(host);
  const core = host.core;
  const data = event.data ?? '';
  const start = internals.compositionSel;
  internals.compositionSel = undefined;
  if (start && core.editable) {
    core.setSelection(start, 'user');
    renderEditorView(host);
    if (data) core.insertText(data, 'user', internals.compositionMarks);
  } else renderEditorView(host);
  core.compositionEnd();

}

/** Handles handleEditorPaste for WarRichTextEditor. */
export function handleEditorPaste(host: RichTextEditorHost, event: ClipboardEvent): void {
  event.preventDefault();
  if (!host.core.editable) return;
  const data = event.clipboardData;
  host.paste(
    {
      html: data?.getData('text/html') ?? '',
      text: data?.getData('text/plain') ?? '',
    },
    'paste',
  );

}

/** Handles handleSurfaceFocus for WarRichTextEditor. */
export function handleSurfaceFocus(host: RichTextEditorHost): void {
  applyDomSelection(host);

}
