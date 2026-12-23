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


export const DEFAULT_MESSAGES: ButtonGroupA11yMessages = {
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
export function getKeymap(
  options: KeymapOptions = {},
  messages: Partial<ButtonGroupA11yMessages> = {},
): readonly ButtonGroupKeyBinding[] {
  const { bindings, m }: { bindings: ButtonGroupKeyBinding[]; m: { noButtons: string; noneSelected: string; disabled: string; readOnly: string; loading: string; selected: string; unselected: string; noChanges: string; nowDisabled: string; nowEnabled: string; keyNext: string; keyPrev: string; keyFirst: string; keyLast: string; keyActivate: string; keyDismiss: string; keyOpenMenu: string; keyShowTooltip: string; }; } = computeM(messages, options);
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

/** Computes m for keymap. */
function computeM(messages: Partial<ButtonGroupA11yMessages>, options: KeymapOptions) {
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
  return { bindings, m };
}
