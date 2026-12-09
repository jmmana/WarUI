import { countLines, countText } from './text-area-helpers.js';
import type { WarTextAreaGutterMarker } from './text-area-presentation-helpers.js';

export type WarTextAreaAnnounceLevel = 'off' | 'brief' | 'verbose';
export type WarTextAreaTextAlternativeMode = 'hidden' | 'assistive' | 'visible';
export type WarTextAreaMotionMode = 'auto' | 'reduce' | 'full';

export interface WarTextAreaKeyBinding {
  readonly id: string;
  readonly keys: readonly string[];
  readonly action: string;
  readonly description: string;
  readonly pointerAction?: string;
  readonly note?: string;
}

export interface WarTextAreaKeyboardAlternative {
  readonly id: string;
  readonly pointerAction: string;
  readonly keys: readonly string[];
  readonly buttonLabel?: string;
  readonly steps: readonly string[];
  readonly label: string;
}

export interface WarTextAreaLineItem {
  readonly index: number;
  readonly lineNumber: number;
  readonly name: string;
  readonly value: string;
  readonly length: number;
  readonly position: number;
  readonly setSize: number;
  readonly role: 'listitem';
  readonly active: boolean;
  readonly invalid: boolean;
  readonly level: number;
  readonly group?: string;
  readonly state: 'normal' | 'warning' | 'error' | 'empty';
  readonly hidden?: boolean;
}

export interface WarTextAreaChangeSnapshot {
  readonly value: string;
  readonly lines: readonly string[];
  readonly charCount: number;
  readonly lineCount: number;
  readonly error: string;
  readonly disabled: boolean;
  readonly readOnly: boolean;
  readonly attachmentsCount: number;
}

export const ANNOUNCE_GROUP_MS = 145;
export const MAX_DESCRIBE_PREVIEW_CHARS = 160;
export const MAX_WINDOWED_LINE_ITEMS = 100;
export const MAX_LISTED_LINE_CHANGES = 3;

export function normalizeAnnounceLevel(
  value: unknown,
): WarTextAreaAnnounceLevel {
  if (value === 'off' || value === 'verbose' || value === 'brief') {
    return value;
  }
  return 'brief';
}

export function normalizeTextAlternativeMode(
  value: unknown,
): WarTextAreaTextAlternativeMode {
  if (value === 'visible' || value === 'assistive' || value === 'hidden') {
    return value;
  }
  if (value === 'sr-only') return 'assistive';
  return 'hidden';
}

export function normalizeMotionMode(value: unknown): WarTextAreaMotionMode {
  if (value === 'reduce' || value === 'full' || value === 'auto') {
    return value;
  }
  return 'auto';
}

/** Reads and joins text content of ID-referenced elements across shadow or document roots. */
export function resolveElementTextByIds(
  root: Node | null | undefined,
  ids: string | null | undefined,
  fallbackDoc?: Document | null,
): string {
  if (!ids) return '';
  const queryRoot = root as Partial<Document> | null | undefined;
  const doc = fallbackDoc ?? undefined;
  const lookup = (id: string): string => {
    const inRoot =
      typeof queryRoot?.getElementById === 'function'
        ? queryRoot.getElementById(id)
        : null;
    if (inRoot?.textContent) return inRoot.textContent.trim();
    const inDoc =
      typeof doc?.getElementById === 'function' ? doc.getElementById(id) : null;
    return inDoc?.textContent?.trim() ?? '';
  };
  return ids
    .split(/\s+/)
    .filter(Boolean)
    .map(lookup)
    .filter(Boolean)
    .join(' ');
}

/** Computes the accessible name following ARIA precedence, falling back to `title` or localized default. */
export function resolveComputedAccessibleName(options: {
  label?: string;
  ariaLabel?: string | null;
  ariaLabelledbyText?: string;
  title?: string | null;
  fallback: string;
}): string {
  const labelledby = options.ariaLabelledbyText?.trim();
  if (labelledby) return labelledby;
  const label = options.label?.trim();
  if (label) return label;
  const ariaLabel = options.ariaLabel?.trim();
  if (ariaLabel) return ariaLabel;
  const title = options.title?.trim();
  if (title) return title;
  return options.fallback;
}

/** Builds a concise text alternative describing field state, text excerpt, and limits. */
export function buildTextAreaDescription(options: {
  name: string;
  value: string;
  charCount: number;
  lineCount: number;
  minLength?: number;
  maxLength?: number;
  softLimit?: number;
  hardLimit?: number;
  maxLines?: number;
  maxLineLength?: number;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  error?: string;
  warning?: string;
  success?: string;
  hint?: string;
  externalDescription?: string;
  includeExcerpt?: boolean;
}): string {
  const parts: string[] = [];
  const flags: string[] = [];
  if (options.required) flags.push('required');
  if (options.disabled) flags.push('disabled');
  if (options.readOnly) flags.push('read-only');

  const header = flags.length
    ? `${options.name} (${flags.join(', ')})`
    : options.name;
  parts.push(header);

  if (options.value.length === 0) {
    parts.push('Empty');
  } else {
    const charLabel =
      options.charCount === 1
        ? '1 character'
        : `${options.charCount} characters`;
    const lineLabel =
      options.lineCount === 1 ? '1 line' : `${options.lineCount} lines`;
    parts.push(`${charLabel}, ${lineLabel}`);

    if (options.includeExcerpt !== false) {
      const normalized = options.value.replace(/\s+/g, ' ').trim();
      if (normalized) {
        const excerpt =
          normalized.length > MAX_DESCRIBE_PREVIEW_CHARS
            ? `${normalized.slice(0, MAX_DESCRIBE_PREVIEW_CHARS)}… (${options.value.length} total characters)`
            : normalized;
        parts.push(`Text: "${excerpt}"`);
      }
    }
  }

  const limits: string[] = [];
  if (options.minLength !== undefined) {
    limits.push(`min ${options.minLength} characters`);
  }
  if (options.maxLength !== undefined) {
    limits.push(`max ${options.maxLength} characters`);
  }
  if (options.softLimit !== undefined) {
    limits.push(`recommended max ${options.softLimit} characters`);
  }
  if (options.hardLimit !== undefined) {
    limits.push(`hard limit ${options.hardLimit} characters`);
  }
  if (options.maxLines !== undefined) {
    limits.push(`max ${options.maxLines} lines`);
  }
  if (options.maxLineLength !== undefined) {
    limits.push(`max ${options.maxLineLength} characters per line`);
  }
  if (limits.length > 0) {
    parts.push(`Limits: ${limits.join(', ')}`);
  }

  if (options.error) parts.push(`Error: ${options.error}`);
  else if (options.warning) parts.push(`Warning: ${options.warning}`);
  else if (options.success) parts.push(`Status: ${options.success}`);

  if (options.hint) parts.push(options.hint);
  if (options.externalDescription) parts.push(options.externalDescription);

  return `${parts.join('. ')}.`;
}

/** Returns the complete, context-aware keyboard map without hijacking reserved browser shortcuts. */
export function buildKeymap(options: {
  historyEnabled: boolean;
  findEnabled: boolean;
  shortcutsEnabled: boolean;
  tabBehavior: 'focus' | 'indent';
  sendMode: 'none' | 'enter' | 'shift-enter' | 'ctrl-enter' | 'meta-enter' | 'mod-enter';
  resizeEnabled: boolean;
  emojiPicker: boolean;
  snippetsEnabled: boolean;
  fullscreenEnabled: boolean;
  hasTooltip: boolean;
  inlineEditing: boolean;
}): readonly WarTextAreaKeyBinding[] {
  const bindings: WarTextAreaKeyBinding[] = [
    {
      id: 'type',
      keys: ['Printable keys', 'Enter', 'Backspace'],
      action: 'Edit text',
      description: 'Type, insert new lines, and delete text natively (IME composition respected)',
      note: 'Native browser editing; never intercepted during IME composition',
    },
    {
      id: 'select',
      keys: ['Shift+ArrowKeys', 'Ctrl/Cmd+A'],
      action: 'Select text',
      description: 'Extend or select all text without dragging',
      pointerAction: 'Drag across text to select',
    },
  ];

  if (options.tabBehavior === 'indent') {
    bindings.push(
      {
        id: 'indent',
        keys: ['Tab', 'Shift+Tab'],
        action: 'Indent or outdent lines',
        description: 'Indent or outdent selected lines; press Escape first to move focus',
      },
      {
        id: 'escape-tab',
        keys: ['Escape'],
        action: 'Release Tab focus trap',
        description: 'Allow the next Tab key press to move focus out of the text area',
      },
    );
  } else {
    bindings.push({
      id: 'focus-next',
      keys: ['Tab', 'Shift+Tab'],
      action: 'Move focus',
      description: 'Move focus to the next or previous interactive control',
    });
  }

  if (options.historyEnabled) {
    bindings.push(
      {
        id: 'undo',
        keys: ['Ctrl/Cmd+Z'],
        action: 'Undo',
        description: 'Revert the last edit step',
      },
      {
        id: 'redo',
        keys: ['Ctrl/Cmd+Shift+Z', 'Ctrl+Y'],
        action: 'Redo',
        description: 'Reapply the last undone edit step',
      },
    );
  }

  if (options.findEnabled) {
    bindings.push({
      id: 'find',
      keys: ['Ctrl/Cmd+F', 'Ctrl/Cmd+H'],
      action: 'Find and replace',
      description: 'Open the in-field find and replace bar',
      note: 'Only active when find-enabled is set so browser find stays intact otherwise',
    });
  }

  if (options.shortcutsEnabled) {
    bindings.push(
      {
        id: 'bold',
        keys: ['Ctrl/Cmd+B'],
        action: 'Bold',
        description: 'Wrap selection with **',
      },
      {
        id: 'italic',
        keys: ['Ctrl/Cmd+I'],
        action: 'Italic',
        description: 'Wrap selection with *',
      },
      {
        id: 'code',
        keys: ['Ctrl/Cmd+E'],
        action: 'Inline code',
        description: 'Wrap selection with backticks',
      },
      {
        id: 'link',
        keys: ['Ctrl/Cmd+K'],
        action: 'Insert link',
        description: 'Wrap selection as a Markdown link',
      },
    );
  }

  if (options.sendMode !== 'none') {
    const sendKey =
      options.sendMode === 'enter'
        ? 'Enter'
        : options.sendMode === 'shift-enter'
          ? 'Shift+Enter'
          : options.sendMode === 'ctrl-enter'
            ? 'Ctrl+Enter'
            : options.sendMode === 'meta-enter'
              ? 'Cmd+Enter'
              : 'Ctrl/Cmd+Enter';
    bindings.push({
      id: 'send',
      keys: [sendKey],
      action: 'Send message',
      description: 'Submit the current message',
    });
  }

  if (options.resizeEnabled) {
    bindings.push(
      {
        id: 'resize',
        keys: ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'],
        action: 'Resize text area',
        description: 'Resize height or width when focused on the resize handle',
        pointerAction: 'Drag resize handle',
      },
      {
        id: 'resize-reset',
        keys: ['Home'],
        action: 'Reset size',
        description: 'Restore default dimensions when focused on the resize handle',
      },
    );
  }

  if (options.hasTooltip) {
    bindings.push({
      id: 'tooltip',
      keys: ['F1', 'Alt+H'],
      action: 'Toggle tooltip',
      description: 'Show or hide tooltip details; press Escape to dismiss',
      pointerAction: 'Hover field for tooltip',
    });
  }

  if (
    options.emojiPicker ||
    options.snippetsEnabled ||
    options.fullscreenEnabled ||
    options.hasTooltip ||
    options.inlineEditing ||
    options.findEnabled
  ) {
    bindings.push({
      id: 'dismiss',
      keys: ['Escape'],
      action: 'Dismiss popup or cancel',
      description: 'Close open menus, tooltips, find bar, or fullscreen without losing text',
    });
  }

  return bindings;
}

/** Builds pointer-free keyboard and button alternatives for every pointer-based action. */
export function buildKeyboardAlternatives(options: {
  resizeEnabled: boolean;
  attachable: boolean;
  dropText: boolean;
  hasTooltip: boolean;
  clearable: boolean;
  copyButton: boolean;
  fullscreenEnabled: boolean;
  hasToolbar: boolean;
  hasSnippets: boolean;
}): readonly WarTextAreaKeyboardAlternative[] {
  const list: WarTextAreaKeyboardAlternative[] = [
    {
      id: 'select-text',
      pointerAction: 'Drag pointer to select text',
      keys: ['Shift+ArrowKeys', 'Ctrl/Cmd+A'],
      steps: [
        'Move caret with Arrow keys',
        'Hold Shift with Arrow keys to adjust selection, or press Ctrl/Cmd+A to select all',
      ],
      label: 'Select text: Shift+Arrow keys or Ctrl/Cmd+A',
    },
  ];

  if (options.resizeEnabled) {
    list.push({
      id: 'resize-drag',
      pointerAction: 'Drag resize handle',
      keys: ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home'],
      buttonLabel: 'Resize text area',
      steps: [
        'Tab to the Resize text area handle',
        'Press Arrow keys to adjust height or width',
        'Press Home to reset size or Escape to cancel',
      ],
      label: 'Resize: Tab to Resize handle, then use Arrow keys or Home',
    });
  }

  if (options.attachable || options.dropText) {
    list.push({
      id: 'file-drop',
      pointerAction: 'Drag and drop file onto field',
      keys: ['Enter', 'Space', 'Ctrl/Cmd+V'],
      buttonLabel: 'Upload file',
      steps: [
        'Tab to the Upload or Attach file button',
        'Press Enter or Space to browse files, or paste with Ctrl/Cmd+V',
      ],
      label: 'Upload or drop file: Activate Upload/Attach button with Enter or Space',
    });
  }

  if (options.hasTooltip) {
    list.push({
      id: 'hover-tooltip',
      pointerAction: 'Hover to read tooltip',
      keys: ['Tab', 'F1', 'Alt+H', 'Escape'],
      steps: [
        'Focus the text area or press F1 / Alt+H to open details',
        'Press Escape to dismiss without leaving the field',
      ],
      label: 'Tooltip details: Focus field or press F1 / Alt+H; Escape to dismiss',
    });
  }

  if (options.clearable || options.copyButton || options.fullscreenEnabled || options.hasToolbar) {
    list.push({
      id: 'action-buttons',
      pointerAction: 'Click toolbar or corner actions',
      keys: ['Tab', 'Enter', 'Space'],
      steps: [
        'Tab to the desired action button',
        'Press Enter or Space to trigger the action',
      ],
      label: 'Actions: Tab to any action button and press Enter or Space',
    });
  }

  if (options.hasSnippets) {
    list.push({
      id: 'snippet-placeholders',
      pointerAction: 'Click placeholder ranges to fill template',
      keys: ['Tab', 'Shift+Tab', 'Escape'],
      steps: [
        'Insert a template from the Templates button or shortcut',
        'Press Tab to jump to each placeholder, Escape when finished',
      ],
      label: 'Template placeholders: Tab for next placeholder, Escape to finish',
    });
  }

  return list;
}

/** Returns the 0-based line index containing `selectionStart`. */
export function computeActiveLineIndex(
  value: string,
  selectionStart: number,
): number {
  const clamped = Math.max(0, Math.min(selectionStart, value.length));
  let line = 0;
  for (let i = 0; i < clamped; i += 1) {
    if (value.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

/** Returns the character offset where 0-based `lineIndex` begins. */
export function computeLineStartOffset(
  value: string,
  lineIndex: number,
): number {
  if (lineIndex <= 0) return 0;
  let line = 0;
  for (let i = 0; i < value.length; i += 1) {
    if (value.charCodeAt(i) === 10) {
      line += 1;
      if (line === lineIndex) return i + 1;
    }
  }
  return value.length;
}

function detectLineLevelAndGroup(line: string): {
  level: number;
  group?: string;
} {
  const heading = /^(#{1,6})\s+(.+)$/.exec(line.trim());
  if (heading) {
    return {
      level: heading[1]!.length,
      group: `Heading ${heading[1]!.length}`,
    };
  }
  const indentMatch = /^(\s+)/.exec(line);
  if (indentMatch) {
    const spaces = indentMatch[1]!.replace(/\t/g, '  ').length;
    const level = Math.min(6, 1 + Math.floor(spaces / 2));
    return level > 1 ? { level, group: `Indent level ${level}` } : { level: 1 };
  }
  return { level: 1 };
}

/** Exposes semantic metadata (name, value, position, size, group, level, state) for each line. */
export function buildLineItems(options: {
  value: string;
  activeLineIndex: number;
  maxLineLength?: number;
  maxLines?: number;
  gutterMarkers?: Readonly<Record<number, WarTextAreaGutterMarker>>;
  hiddenLineIndices?: ReadonlySet<number>;
}): readonly WarTextAreaLineItem[] {
  const rawLines = options.value.split('\n');
  const markerMap = new Map<number, WarTextAreaGutterMarker>();
  if (options.gutterMarkers && typeof options.gutterMarkers === 'object') {
    for (const [key, m] of Object.entries(options.gutterMarkers)) {
      const lineNum = Number(key);
      if (m && Number.isInteger(lineNum) && lineNum > 0) {
        markerMap.set(lineNum, m);
      }
    }
  }

  const visibleRaw: { index: number; text: string }[] = [];
  for (let i = 0; i < rawLines.length; i += 1) {
    if (options.hiddenLineIndices?.has(i)) continue;
    visibleRaw.push({ index: i, text: rawLines[i] ?? '' });
  }

  const setSize = visibleRaw.length;
  return visibleRaw.map((entry, posIndex) => {
    const lineNumber = entry.index + 1;
    const marker = markerMap.get(lineNumber);
    const overLineLen =
      options.maxLineLength !== undefined &&
      entry.text.length > options.maxLineLength;
    const overLineCount =
      options.maxLines !== undefined && lineNumber > options.maxLines;
    const invalid =
      marker?.tone === 'error' || overLineLen || overLineCount;
    const state: WarTextAreaLineItem['state'] = invalid
      ? 'error'
      : marker?.tone === 'warning'
        ? 'warning'
        : entry.text.length === 0
          ? 'empty'
          : 'normal';
    const { level, group } = detectLineLevelAndGroup(entry.text);
    return {
      index: entry.index,
      lineNumber,
      name: `Line ${lineNumber}`,
      value: entry.text,
      length: entry.text.length,
      position: posIndex + 1,
      setSize,
      role: 'listitem',
      active: entry.index === options.activeLineIndex,
      invalid,
      level,
      group,
      state,
      hidden: false,
    };
  });
}

/** Windows large line item lists around the active line while keeping exact `position`/`setSize`. */
export function windowLineItems(
  items: readonly WarTextAreaLineItem[],
  activeLineIndex: number,
  maxItems: number = MAX_WINDOWED_LINE_ITEMS,
): readonly WarTextAreaLineItem[] {
  if (items.length <= maxItems) return items;
  const activePos = Math.max(
    0,
    items.findIndex((it) => it.index === activeLineIndex),
  );
  const half = Math.floor(maxItems / 2);
  let start = Math.max(0, activePos - half);
  if (start + maxItems > items.length) {
    start = Math.max(0, items.length - maxItems);
  }
  return items.slice(start, start + maxItems);
}

/** Creates a change-tracking snapshot for `describeChanges()`. */
export function createChangeSnapshot(options: {
  value: string;
  countMode: 'grapheme' | 'codepoint' | 'utf16' | 'byte';
  error: string;
  disabled: boolean;
  readOnly: boolean;
  attachmentsCount: number;
}): WarTextAreaChangeSnapshot {
  return {
    value: options.value,
    lines: options.value.split('\n'),
    charCount: countText(options.value, options.countMode),
    lineCount: countLines(options.value),
    error: options.error,
    disabled: options.disabled,
    readOnly: options.readOnly,
    attachmentsCount: options.attachmentsCount,
  };
}

/** Summarises what changed between two snapshots in concise words. */
export function summarizeChangesOverTime(
  before: WarTextAreaChangeSnapshot,
  after: WarTextAreaChangeSnapshot,
  label: string,
): { summary: string; changed: boolean } {
  const parts: string[] = [];

  if (before.value !== after.value) {
    const shared = Math.min(before.lines.length, after.lines.length);
    const lineChanges: string[] = [];
    for (let i = 0; i < shared; i += 1) {
      const prevLine = before.lines[i] ?? '';
      const nextLine = after.lines[i] ?? '';
      if (prevLine !== nextLine) {
        const delta = nextLine.length - prevLine.length;
        const deltaStr = delta >= 0 ? `+${delta}` : `${delta}`;
        lineChanges.push(
          `line ${i + 1} changed (${deltaStr} chars, ${prevLine.length} to ${nextLine.length})`,
        );
      }
    }

    if (after.lines.length > before.lines.length) {
      const added = after.lines.length - before.lines.length;
      const fromLine = before.lines.length + 1;
      const toLine = after.lines.length;
      const range =
        added === 1 ? `line ${fromLine}` : `lines ${fromLine}–${toLine}`;
      lineChanges.push(
        `added ${added} ${added === 1 ? 'line' : 'lines'} (${range})`,
      );
    } else if (after.lines.length < before.lines.length) {
      const removed = before.lines.length - after.lines.length;
      const fromLine = after.lines.length + 1;
      const toLine = before.lines.length;
      const range =
        removed === 1 ? `line ${fromLine}` : `lines ${fromLine}–${toLine}`;
      lineChanges.push(
        `removed ${removed} ${removed === 1 ? 'line' : 'lines'} (${range})`,
      );
    }

    const listed = lineChanges.slice(0, MAX_LISTED_LINE_CHANGES);
    const remaining = lineChanges.length - listed.length;
    const charDelta = after.charCount - before.charCount;
    const charDeltaStr = charDelta >= 0 ? `+${charDelta}` : `${charDelta}`;

    if (listed.length > 0) {
      parts.push(
        `${listed.join('; ')}${remaining > 0 ? `; and ${remaining} more line changes` : ''} (total ${after.charCount} chars, ${charDeltaStr})`,
      );
    } else {
      parts.push(`text updated (${charDeltaStr} chars, total ${after.charCount})`);
    }
  }

  if (before.error !== after.error) {
    parts.push(
      after.error ? `error: "${after.error}"` : 'validation error cleared',
    );
  }
  if (before.disabled !== after.disabled) {
    parts.push(after.disabled ? 'now disabled' : 'enabled again');
  }
  if (before.readOnly !== after.readOnly) {
    parts.push(after.readOnly ? 'now read-only' : 'editable again');
  }
  if (before.attachmentsCount !== after.attachmentsCount) {
    parts.push(
      `attachments changed from ${before.attachmentsCount} to ${after.attachmentsCount}`,
    );
  }

  if (parts.length === 0) {
    return { summary: 'No changes.', changed: false };
  }

  const prefix = label.trim() || 'Text area';
  return {
    summary: `${prefix}: ${parts.join('; ')}.`,
    changed: true,
  };
}
