import { type KeyboardAlternativesOptions, type ButtonGroupPointerAlternative, type ButtonGroupItemSnapshot, type ButtonGroupA11ySnapshot, type ButtonGroupA11yMessages, type ButtonGroupTextFormat, DEFAULT_MESSAGES } from './button-group-a11y-announce.js';

/**
 * Returns documented pointer-free alternatives for pointer interactions.
 */
export function getKeyboardAlternatives(
  options: KeyboardAlternativesOptions = {},
): readonly ButtonGroupPointerAlternative[] {
  const list: ButtonGroupPointerAlternative[] = computeList(options);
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


/** Computes list for keyboardAlternatives. */
function computeList(options: KeyboardAlternativesOptions) {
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
  return list;
}

function computeSummarizeLabels(labels: readonly string[], limit = MAX_LISTED_ITEMS): string {
  if (labels.length <= limit) return labels.join(', ');
  const shown = labels.slice(0, limit).join(', ');
  return `${shown} (+${labels.length - limit} more)`;
}


function getItemStateNotes(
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
export function getTextAlternative(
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
      const notes = getItemStateNotes(item, snapshot.mode, m);
      const detail = notes.length > 0 ? ` (${notes.join(', ')})` : '';
      return `${item.position} of ${item.size}: ${item.label}${detail}`;
    });
    if (snapshot.items.length > MAX_LIST_ROWS) {
      rows.push(`... +${snapshot.items.length - MAX_LIST_ROWS} more`);
    }
    return `${header}${rows.join('; ')}`;
  }

  const names = computeSummarizeLabels(snapshot.items.map((item) => item.label));
  if (snapshot.mode === 'action') {
    const pressed = snapshot.items
      .filter((item) => item.pressed)
      .map((item) => item.label);
    const base = `${header}${snapshot.items.length} ${snapshot.items.length === 1 ? 'action' : 'actions'}: ${names}`;
    return pressed.length > 0 ? `${base}; pressed: ${computeSummarizeLabels(pressed)}` : base;
  }

  const selected = snapshot.items
    .filter((item) => item.selected)
    .map((item) => item.label);
  const selectedText =
    selected.length > 0 ? computeSummarizeLabels(selected) : m.noneSelected;
  return `${header}${snapshot.items.length} ${snapshot.items.length === 1 ? 'button' : 'buttons'} (${names}); ${m.selected}: ${selectedText}`;
}


/**
 * Alias for `textAlternative(snapshot, format, messages)` providing the readable group description.
 */
export function getDescribe(
  snapshot: ButtonGroupA11ySnapshot,
  format: ButtonGroupTextFormat = 'summary',
  messages: Partial<ButtonGroupA11yMessages> = {},
): string {
  return getTextAlternative(snapshot, format, messages);
}


/** Computes summarize change list for the button group. */
export function computeSummarizeChangeList(
  verb: string,
  items: readonly string[],
  nounPlural: string,
): string {
  if (items.length <= 3) return `${verb} ${items.join(', ')}`;
  return `${items.length} ${nounPlural}`;
}
