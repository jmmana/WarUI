import type { WarTextAreaGutterMarker } from './text-area-presentation-helpers.js';
import {
  MAX_WINDOWED_LINE_ITEMS,
  type WarTextAreaKeyboardAlternative,
  type WarTextAreaLineItem,
} from './text-area-a11y-types.js';

/** Describes selecting text without a pointer. */
function createSelectTextAlternative(): WarTextAreaKeyboardAlternative {
  return {
    id: 'select-text',
    pointerAction: 'Drag pointer to select text',
    keys: ['Shift+ArrowKeys', 'Ctrl/Cmd+A'],
    steps: [
      'Move caret with Arrow keys',
      'Hold Shift with Arrow keys to adjust selection, or press Ctrl/Cmd+A to select all',
    ],
    label: 'Select text: Shift+Arrow keys or Ctrl/Cmd+A',
  };
}

/** Describes resizing with the handle without a pointer. */
function createResizeAlternative(): WarTextAreaKeyboardAlternative {
  return {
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
  };
}

/** Describes dropping a file onto the field without a pointer. */
function createFileDropAlternative(): WarTextAreaKeyboardAlternative {
  return {
    id: 'file-drop',
    pointerAction: 'Drag and drop file onto field',
    keys: ['Enter', 'Space', 'Ctrl/Cmd+V'],
    buttonLabel: 'Upload file',
    steps: [
      'Tab to the Upload or Attach file button',
      'Press Enter or Space to browse files, or paste with Ctrl/Cmd+V',
    ],
    label: 'Upload or drop file: Activate Upload/Attach button with Enter or Space',
  };
}

/** Describes reading the tooltip on hover without a pointer. */
function createTooltipAlternative(): WarTextAreaKeyboardAlternative {
  return {
    id: 'hover-tooltip',
    pointerAction: 'Hover to read tooltip',
    keys: ['Tab', 'F1', 'Alt+H', 'Escape'],
    steps: [
      'Focus the text area or press F1 / Alt+H to open details',
      'Press Escape to dismiss without leaving the field',
    ],
    label: 'Tooltip details: Focus field or press F1 / Alt+H; Escape to dismiss',
  };
}

/** Describes clicking the toolbar or corner actions without a pointer. */
function createActionButtonsAlternative(): WarTextAreaKeyboardAlternative {
  return {
    id: 'action-buttons',
    pointerAction: 'Click toolbar or corner actions',
    keys: ['Tab', 'Enter', 'Space'],
    steps: [
      'Tab to the desired action button',
      'Press Enter or Space to trigger the action',
    ],
    label: 'Actions: Tab to any action button and press Enter or Space',
  };
}

/** Describes filling template placeholders without a pointer. */
function createSnippetPlaceholdersAlternative(): WarTextAreaKeyboardAlternative {
  return {
    id: 'snippet-placeholders',
    pointerAction: 'Click placeholder ranges to fill template',
    keys: ['Tab', 'Shift+Tab', 'Escape'],
    steps: [
      'Insert a template from the Templates button or shortcut',
      'Press Tab to jump to each placeholder, Escape when finished',
    ],
    label: 'Template placeholders: Tab for next placeholder, Escape to finish',
  };
}

/** Builds pointer-free keyboard and button alternatives for every pointer-based action. */
export function createKeyboardAlternatives(options: {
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
  const list: WarTextAreaKeyboardAlternative[] = [createSelectTextAlternative()];
  if (options.resizeEnabled) {
    list.push(createResizeAlternative());
  }

  if (options.attachable || options.dropText) {
    list.push(createFileDropAlternative());
  }

  if (options.hasTooltip) {
    list.push(createTooltipAlternative());
  }

  if (options.clearable || options.copyButton || options.fullscreenEnabled || options.hasToolbar) {
    list.push(createActionButtonsAlternative());
  }

  if (options.hasSnippets) {
    list.push(createSnippetPlaceholdersAlternative());
  }

  return list;
}

/** Returns the 0-based line index containing `selectionStart`. @exception default-path */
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

/** Resolve line level and group. @exception default-path */
function resolveLineLevelAndGroup(line: string): {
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

/** Lists the lines that are not hidden, each with its original index. @exception default-path */
function getVisibleRawLines(
  rawLines: readonly string[],
  hiddenLineIndices: ReadonlySet<number> | undefined,
): { index: number; text: string }[] {
  const visibleRaw: { index: number; text: string }[] = [];
  for (let i = 0; i < rawLines.length; i += 1) {
    if (hiddenLineIndices?.has(i)) continue;
    visibleRaw.push({ index: i, text: rawLines[i] ?? '' });
  }
  return visibleRaw;
}

/** Exposes semantic metadata (name, value, position, size, group, level, state) for each line. @exception default-path */
export function createLineItems(options: {
  value: string;
  activeLineIndex: number;
  maxLineLength?: number;
  maxLines?: number;
  gutterMarkers?: Readonly<Record<number, WarTextAreaGutterMarker>>;
  hiddenLineIndices?: ReadonlySet<number>;
}): readonly WarTextAreaLineItem[] {
  const rawLines = options.value.split('\n');
  const markerMap = createMarkerMap(options);

  const visibleRaw = getVisibleRawLines(rawLines, options.hiddenLineIndices);

  const setSize = visibleRaw.length;
  return visibleRaw.map((entry, posIndex) => {
    const lineNumber = entry.index + 1;
    const marker = markerMap.get(lineNumber);
    const overLineLen =
      options.maxLineLength !== undefined &&
      entry.text.length > options.maxLineLength;
    const overLineCount =
      options.maxLines !== undefined && lineNumber > options.maxLines;
    const invalid = marker?.tone === 'error' || overLineLen || overLineCount;
    const state: WarTextAreaLineItem['state'] = invalid
      ? 'error'
      : marker?.tone === 'warning'
        ? 'warning'
        : entry.text.length === 0
          ? 'empty'
          : 'normal';
    const { level, group } = resolveLineLevelAndGroup(entry.text);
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

/** Maps line numbers to their valid gutter markers. @exception default-path */
function createMarkerMap(
  options: { value: string; activeLineIndex: number; maxLineLength?: number; maxLines?: number; gutterMarkers?: Readonly<Record<number, WarTextAreaGutterMarker>>; hiddenLineIndices?: ReadonlySet<number>; },
) {
  const markerMap = new Map<number, WarTextAreaGutterMarker>();
  if (options.gutterMarkers && typeof options.gutterMarkers === 'object') {
    for (const [key, m] of Object.entries(options.gutterMarkers)) {
      const lineNum = Number(key);
      if (m && Number.isInteger(lineNum) && lineNum > 0) {
        markerMap.set(lineNum, m);
      }
    }
  }
  return markerMap;
}

/** Windows large line item lists around the active line while keeping exact `position`/`setSize`. @exception default-path */
export function getWindowLineItems(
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

export { createKeyboardAlternatives as buildKeyboardAlternatives };
