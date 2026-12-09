/** Pure accessibility helpers for `war-button-group`: keymap, text alternatives, item semantics and change summaries. */

export const ANNOUNCE_LEVELS = ['off', 'minimal', 'normal', 'verbose'] as const;
export const TEXT_ALTERNATIVES = ['hidden', 'sr-only', 'visible'] as const;
export const MOTIONS = ['auto', 'reduce', 'full'] as const;

export type AnnounceLevel = (typeof ANNOUNCE_LEVELS)[number];
export type TextAlternativeMode = (typeof TEXT_ALTERNATIVES)[number];
export type MotionPreference = (typeof MOTIONS)[number];
export type ButtonGroupTextFormat = 'summary' | 'list';

/** One documented keyboard shortcut of `war-button-group`. */
export interface ButtonGroupKeyBinding {
  keys: readonly string[];
  action: string;
  description: string;
  scope: 'group' | 'menu' | 'tooltip' | 'confirm';
}

/** One pointer-free alternative for a pointer-oriented interaction. */
export interface ButtonGroupPointerAlternative {
  pointerAction: string;
  keyboardAlternative: string;
  steps: readonly string[];
  label: string;
}

/** Semantic snapshot of one button in the group. */
export interface ButtonGroupItemSnapshot {
  label: string;
  value: string;
  selected: boolean;
  pressed?: boolean;
  disabled: boolean;
  loading: boolean;
  badge?: string;
  position: number;
  size: number;
  section?: boolean;
}

/** Semantic snapshot of the whole group for descriptions and change diffs. */
export interface ButtonGroupA11ySnapshot {
  label: string;
  mode: 'action' | 'single' | 'multiple';
  disabled: boolean;
  readOnly: boolean;
  items: readonly ButtonGroupItemSnapshot[];
}

export interface KeymapOptions {
  orientation?: 'horizontal' | 'vertical';
  hasMenu?: boolean;
  hasTooltip?: boolean;
  hasRepeat?: boolean;
}

export interface KeyboardAlternativesOptions {
  hasTooltip?: boolean;
  hasRepeat?: boolean;
  hasMenu?: boolean;
  hasConfirm?: boolean;
}

export interface ButtonGroupA11yMessages {
  noButtons: string;
  noneSelected: string;
  disabled: string;
  readOnly: string;
  loading: string;
  selected: string;
  unselected: string;
  noChanges: string;
  nowDisabled: string;
  nowEnabled: string;
  keyNext: string;
  keyPrev: string;
  keyFirst: string;
  keyLast: string;
  keyActivate: string;
  keyDismiss: string;
  keyOpenMenu: string;
  keyShowTooltip: string;
}

const DEFAULT_MESSAGES: ButtonGroupA11yMessages = {
  noButtons: 'No buttons',
  noneSelected: 'none',
  disabled: 'disabled',
  readOnly: 'read only',
  loading: 'loading',
  selected: 'selected',
  unselected: 'not selected',
  noChanges: 'No changes since the last summary',
  nowDisabled: 'Group disabled',
  nowEnabled: 'Group enabled',
  keyNext: 'Move focus to next button',
  keyPrev: 'Move focus to previous button',
  keyFirst: 'Move focus to first button',
  keyLast: 'Move focus to last button',
  keyActivate: 'Activate or toggle focused button',
  keyDismiss: 'Close open menu, tooltip, confirmation, or undo banner',
  keyOpenMenu: 'Open overflow or dropdown menu',
  keyShowTooltip: 'Show tooltip for focused button',
};

export type GroupKeyCommand =
  | 'next'
  | 'prev'
  | 'first'
  | 'last'
  | 'dismiss'
  | 'tooltip';

/**
 * Resolves a keyboard event into a group navigation/dismiss command.
 * Ignores IME composition and browser/OS modifier shortcuts (`Ctrl`, `Meta`, `Alt`).
 */
export function resolveGroupKey(
  event: Pick<
    KeyboardEvent,
    'key' | 'ctrlKey' | 'metaKey' | 'altKey' | 'isComposing' | 'keyCode'
  >,
  options: { axis: 'x' | 'y'; rtl: boolean },
): GroupKeyCommand | null {
  if (event.isComposing || event.keyCode === 229) return null;
  if (event.ctrlKey || event.metaKey || event.altKey) return null;
  const { key } = event;
  if (key === 'Home') return 'first';
  if (key === 'End') return 'last';
  if (key === 'Escape') return 'dismiss';
  if (key === 'F1') return 'tooltip';
  if (options.axis === 'x') {
    if (key === 'ArrowRight') return options.rtl ? 'prev' : 'next';
    if (key === 'ArrowLeft') return options.rtl ? 'next' : 'prev';
  } else {
    if (key === 'ArrowDown') return 'next';
    if (key === 'ArrowUp') return 'prev';
  }
  return null;
}

/**
 * Returns the documented keyboard bindings supported by `war-button-group`.
 * Avoids overriding browser/OS shortcuts (`Tab`, `Ctrl`, `Meta`, `Alt`).
 */
export function keymap(
  options: KeymapOptions = {},
  messages: Partial<ButtonGroupA11yMessages> = {},
): readonly ButtonGroupKeyBinding[] {
  const m = { ...DEFAULT_MESSAGES, ...messages };
  const vertical = options.orientation === 'vertical';
  const bindings: ButtonGroupKeyBinding[] = [
    {
      keys: [vertical ? 'ArrowDown' : 'ArrowRight'],
      action: 'next',
      description: m.keyNext,
      scope: 'group',
    },
    {
      keys: [vertical ? 'ArrowUp' : 'ArrowLeft'],
      action: 'prev',
      description: m.keyPrev,
      scope: 'group',
    },
    {
      keys: ['Home'],
      action: 'first',
      description: m.keyFirst,
      scope: 'group',
    },
    {
      keys: ['End'],
      action: 'last',
      description: m.keyLast,
      scope: 'group',
    },
    {
      keys: ['Enter', 'Space'],
      action: 'activate',
      description: m.keyActivate,
      scope: 'group',
    },
    {
      keys: ['Escape'],
      action: 'dismiss',
      description: m.keyDismiss,
      scope: 'group',
    },
  ];
  if (options.hasMenu) {
    bindings.push({
      keys: ['ArrowDown', 'ArrowUp'],
      action: 'open-menu',
      description: m.keyOpenMenu,
      scope: 'menu',
    });
  }
  if (options.hasTooltip) {
    bindings.push({
      keys: ['F1'],
      action: 'show-tooltip',
      description: m.keyShowTooltip,
      scope: 'tooltip',
    });
  }
  if (options.hasRepeat) {
    bindings.push({
      keys: ['Space'],
      action: 'repeat',
      description: 'Hold Space to repeat action, or press Enter repeatedly',
      scope: 'group',
    });
  }
  return bindings;
}

/**
 * Returns documented pointer-free alternatives for pointer interactions.
 */
export function keyboardAlternatives(
  options: KeyboardAlternativesOptions = {},
): readonly ButtonGroupPointerAlternative[] {
  const list: ButtonGroupPointerAlternative[] = [
    {
      pointerAction: 'click',
      keyboardAlternative: 'Enter or Space',
      steps: ['Move focus to the button with Tab or Arrow keys', 'Press Enter or Space to activate'],
      label: 'Activate or select button without pointer',
    },
  ];
  if (options.hasTooltip !== false) {
    list.push({
      pointerAction: 'hover',
      keyboardAlternative: 'Focus or F1 (Escape to dismiss)',
      steps: [
        'Move keyboard focus onto the button to reveal its tooltip',
        'Press F1 to re-open if dismissed, or Escape to dismiss',
      ],
      label: 'Read tooltip details without hovering',
    });
  }
  if (options.hasRepeat) {
    list.push({
      pointerAction: 'long-press',
      keyboardAlternative: 'Hold Space or press Enter repeatedly',
      steps: [
        'Focus the repeat button',
        'Hold Space to repeat automatically, or press Enter step by step',
      ],
      label: 'Trigger repeating actions without holding a pointer',
    });
  }
  if (options.hasMenu) {
    list.push({
      pointerAction: 'menu-click',
      keyboardAlternative: 'Enter / ArrowDown, Arrow keys, Escape',
      steps: [
        'Focus the menu or overflow trigger and press Enter or ArrowDown',
        'Use ArrowUp / ArrowDown / Home / End to choose an item and Enter to activate',
        'Press Escape to close and return focus to the trigger',
      ],
      label: 'Operate overflow and dropdown menus by keyboard',
    });
  }
  if (options.hasConfirm) {
    list.push({
      pointerAction: 'confirm-click',
      keyboardAlternative: 'Enter on Confirm / Cancel, or Escape',
      steps: [
        'Activate the button with Enter or Space to open the confirmation prompt',
        'Review the prompt; focus starts on Cancel for safety',
        'Press Tab to move between Confirm and Cancel, or Escape to cancel',
      ],
      label: 'Complete multi-step confirmation by keyboard',
    });
  }
  return list;
}

const MAX_LISTED_ITEMS = 10;
const MAX_LIST_ROWS = 25;

function summarizeLabels(labels: readonly string[], limit = MAX_LISTED_ITEMS): string {
  if (labels.length <= limit) return labels.join(', ');
  const shown = labels.slice(0, limit).join(', ');
  return `${shown} (+${labels.length - limit} more)`;
}

function itemStateNotes(
  item: ButtonGroupItemSnapshot,
  mode: ButtonGroupA11ySnapshot['mode'],
  m: ButtonGroupA11yMessages,
): string[] {
  const notes: string[] = [];
  if (mode !== 'action') {
    notes.push(item.selected ? m.selected : m.unselected);
  } else if (item.pressed !== undefined) {
    notes.push(item.pressed ? 'pressed' : 'not pressed');
  }
  if (item.badge) notes.push(`badge ${item.badge}`);
  if (item.disabled) notes.push(m.disabled);
  if (item.loading) notes.push(m.loading);
  return notes;
}

/**
 * Formats the current group buttons and selection state as readable text.
 */
export function textAlternative(
  snapshot: ButtonGroupA11ySnapshot,
  format: ButtonGroupTextFormat = 'summary',
  messages: Partial<ButtonGroupA11yMessages> = {},
): string {
  const m = { ...DEFAULT_MESSAGES, ...messages };
  const prefix: string[] = [];
  if (snapshot.label) prefix.push(snapshot.label);
  if (snapshot.disabled) prefix.push(m.disabled);
  if (snapshot.readOnly) prefix.push(m.readOnly);
  const header = prefix.length > 0 ? `${prefix.join(' — ')}: ` : '';

  if (snapshot.items.length === 0) {
    return `${header}${m.noButtons}`;
  }

  if (format === 'list') {
    const shown = snapshot.items.slice(0, MAX_LIST_ROWS);
    const rows = shown.map((item) => {
      const notes = itemStateNotes(item, snapshot.mode, m);
      const detail = notes.length > 0 ? ` (${notes.join(', ')})` : '';
      return `${item.position} of ${item.size}: ${item.label}${detail}`;
    });
    if (snapshot.items.length > MAX_LIST_ROWS) {
      rows.push(`... +${snapshot.items.length - MAX_LIST_ROWS} more`);
    }
    return `${header}${rows.join('; ')}`;
  }

  const names = summarizeLabels(snapshot.items.map((item) => item.label));
  if (snapshot.mode === 'action') {
    const pressed = snapshot.items
      .filter((item) => item.pressed)
      .map((item) => item.label);
    const base = `${header}${snapshot.items.length} ${snapshot.items.length === 1 ? 'action' : 'actions'}: ${names}`;
    return pressed.length > 0 ? `${base}; pressed: ${summarizeLabels(pressed)}` : base;
  }

  const selected = snapshot.items
    .filter((item) => item.selected)
    .map((item) => item.label);
  const selectedText =
    selected.length > 0 ? summarizeLabels(selected) : m.noneSelected;
  return `${header}${snapshot.items.length} ${snapshot.items.length === 1 ? 'button' : 'buttons'} (${names}); ${m.selected}: ${selectedText}`;
}

/**
 * Alias for `textAlternative(snapshot, format, messages)` providing the readable group description.
 */
export function describe(
  snapshot: ButtonGroupA11ySnapshot,
  format: ButtonGroupTextFormat = 'summary',
  messages: Partial<ButtonGroupA11yMessages> = {},
): string {
  return textAlternative(snapshot, format, messages);
}

function summarizeChangeList(
  verb: string,
  items: readonly string[],
  nounPlural: string,
): string {
  if (items.length <= 3) return `${verb} ${items.join(', ')}`;
  return `${items.length} ${nounPlural}`;
}

/**
 * Summarises changes between two snapshots in concise, screen-reader-friendly words.
 */
export function changeSummary(
  previous: ButtonGroupA11ySnapshot,
  current: ButtonGroupA11ySnapshot,
  messages: Partial<ButtonGroupA11yMessages> = {},
): string {
  const m = { ...DEFAULT_MESSAGES, ...messages };
  const parts: string[] = [];

  if (previous.disabled !== current.disabled) {
    parts.push(current.disabled ? m.nowDisabled : m.nowEnabled);
  }

  const prevByKey = new Map<string, ButtonGroupItemSnapshot>();
  for (const item of previous.items) {
    prevByKey.set(`${item.value}::${item.label}`, item);
  }
  const currByKey = new Map<string, ButtonGroupItemSnapshot>();
  for (const item of current.items) {
    currByKey.set(`${item.value}::${item.label}`, item);
  }

  const added: string[] = [];
  for (const [key, item] of currByKey) {
    if (!prevByKey.has(key)) added.push(item.label);
  }
  const removed: string[] = [];
  for (const [key, item] of prevByKey) {
    if (!currByKey.has(key)) removed.push(item.label);
  }

  if (added.length > 0) {
    parts.push(summarizeChangeList('Added', added, 'buttons added'));
  }
  if (removed.length > 0) {
    parts.push(summarizeChangeList('Removed', removed, 'buttons removed'));
  }

  const newlySelected: string[] = [];
  const newlyDeselected: string[] = [];
  const badgeChanges: string[] = [];

  for (const [key, curr] of currByKey) {
    const prev = prevByKey.get(key);
    const wasSelected = prev ? prev.selected || Boolean(prev.pressed) : false;
    const isSelected = curr.selected || Boolean(curr.pressed);
    if (isSelected && !wasSelected) newlySelected.push(curr.label);
    else if (prev && !isSelected && wasSelected) newlyDeselected.push(curr.label);

    if (prev && prev.badge !== curr.badge) {
      const prevNum = Number(prev.badge);
      const currNum = Number(curr.badge);
      if (
        prev.badge !== undefined &&
        curr.badge !== undefined &&
        Number.isFinite(prevNum) &&
        Number.isFinite(currNum) &&
        prev.badge.trim() !== '' &&
        curr.badge.trim() !== ''
      ) {
        const delta = currNum - prevNum;
        if (delta > 0) {
          badgeChanges.push(
            `${curr.label} increased by ${delta} (${prevNum} to ${currNum})`,
          );
        } else if (delta < 0) {
          badgeChanges.push(
            `${curr.label} decreased by ${Math.abs(delta)} (${prevNum} to ${currNum})`,
          );
        }
      } else if (curr.badge) {
        badgeChanges.push(`${curr.label} badge changed to ${curr.badge}`);
      } else {
        badgeChanges.push(`${curr.label} badge cleared`);
      }
    }
  }

  if (newlySelected.length > 0) {
    parts.push(summarizeChangeList('Selected', newlySelected, 'items selected'));
  }
  if (newlyDeselected.length > 0) {
    parts.push(
      summarizeChangeList('Deselected', newlyDeselected, 'items deselected'),
    );
  }
  parts.push(...badgeChanges);

  return parts.length > 0 ? parts.join('. ') : m.noChanges;
}

/**
 * Resolves space-separated element IDs in `doc` into one trimmed text string.
 */
export function resolveExternalIds(
  doc: Document | undefined,
  ids: string | null | undefined,
): string {
  if (!doc || !ids) return '';
  return ids
    .trim()
    .split(/\s+/)
    .map((id) => doc.getElementById(id)?.textContent?.trim() ?? '')
    .filter(Boolean)
    .join(' ');
}
