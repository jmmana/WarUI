import {
  formatShortcut,
  parseShortcut,
  type ShortcutModifier,
  type WarPlatform,
} from './platform.js';

export interface FooterHint {
  /** Shortcuts in WarUI syntax, for example "Mod+K". */
  readonly shortcuts: readonly string[];
  readonly action: string;
}

export interface ResolvedFooterHint {
  /** Visible glyphs, for example "↑↓" or "⌘K". Hide from assistive technology. */
  readonly keys: string;
  /** Visually hidden equivalent, for example "Enter to select". */
  readonly label: string;
  readonly action: string;
}

export interface TouchProbe {
  matchMedia?: (query: string) => { matches: boolean };
}

export const BUILT_IN_HINTS: readonly FooterHint[] = [
  { shortcuts: ['ArrowUp', 'ArrowDown'], action: 'navigate' },
  { shortcuts: ['Enter'], action: 'select' },
  { shortcuts: ['Escape'], action: 'close' },
  { shortcuts: ['Mod+K'], action: 'toggle' },
];

const KEY_NAMES: Record<string, string> = {
  escape: 'Escape',
  enter: 'Enter',
  arrowup: 'Up arrow',
  arrowdown: 'Down arrow',
  arrowleft: 'Left arrow',
  arrowright: 'Right arrow',
};

function spokenShortcut(shortcut: string, platform: WarPlatform): string {
  const { modifiers, key } = parseShortcut(shortcut, platform === 'mac');
  const names: Record<ShortcutModifier, string> = {
    alt: platform === 'mac' ? 'Option' : 'Alt',
    ctrl: 'Control',
    meta:
      platform === 'mac' ? 'Command' : platform === 'windows' ? 'Windows' : 'Super',
    shift: 'Shift',
  };
  const keyName = KEY_NAMES[key] ?? (key.length === 1 ? key.toUpperCase() : key);
  return [...modifiers.map((modifier) => names[modifier]), keyName].join(' ');
}

/** Resolves footer hints for a platform: "⌘K" on macOS, "Ctrl+K" elsewhere. */
export function resolveFooterHints(
  platform: WarPlatform,
  hints: readonly FooterHint[] = BUILT_IN_HINTS,
): ResolvedFooterHint[] {
  return hints.map((hint) => ({
    keys: hint.shortcuts
      .map((shortcut) => formatShortcut(shortcut, platform))
      .join(''),
    label: `${hint.shortcuts
      .map((shortcut) => spokenShortcut(shortcut, platform))
      .join(' and ')} to ${hint.action}`,
    action: hint.action,
  }));
}

/** True for devices whose only input is touch (no hover-capable pointer). */
export function isTouchOnly(win?: TouchProbe | null): boolean {
  return (
    win?.matchMedia?.('(any-hover: none) and (any-pointer: coarse)').matches ??
    false
  );
}

/** Hints are hidden by default on touch-only devices; an explicit option always wins. */
export function resolveShowKeyboardHints(
  option: boolean | undefined,
  touchOnly: boolean,
): boolean {
  return option ?? !touchOnly;
}

/** The footer renders only when it has slot content, hints or a result count. */
export function footerVisible(options: {
  slotContent: boolean;
  showHints: boolean;
  showResultCount: boolean;
}): boolean {
  return options.slotContent || options.showHints || options.showResultCount;
}

export function formatResultCount(count: number): string {
  if (!Number.isInteger(count) || count < 0)
    throw new RangeError('Result count must be a non-negative integer');
  if (count === 0) return 'No results';
  return count === 1 ? '1 result' : `${count} results`;
}

export interface ResultCountAnnouncer {
  update(count: number): void;
  dispose(): void;
}

/**
 * Debounces result count announcements for a polite live region. Only the
 * latest count is announced, and an unchanged message is never repeated.
 */
export function createResultCountAnnouncer(
  announce: (message: string) => void,
  delayMs = 300,
): ResultCountAnnouncer {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let last: string | undefined;
  const clear = (): void => {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
  };
  return {
    update(count) {
      const message = formatResultCount(count);
      clear();
      if (message === last) return;
      timer = setTimeout(() => {
        timer = undefined;
        last = message;
        announce(message);
      }, delayMs);
    },
    dispose: clear,
  };
}