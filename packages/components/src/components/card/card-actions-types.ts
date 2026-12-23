/** Types of the declarative card actions. */
/** One entry of the menu of a split button. */
export interface CardActionItem {
  id: string;
  label: string;
  disabled?: boolean;
}

/** A declarative card action (CARD-A05). */
export interface CardAction {
  id: string;
  /** Accessible name; always required, also for icon-only actions. */
  label: string;
  icon?: string;
  iconOnly?: boolean;
  tooltip?: string;
  actionType?: 'button' | 'link' | 'toggle' | 'switch';
  href?: string;
  target?: '_self' | '_blank';
  destructive?: boolean;
  confirm?: boolean;
  confirmMessage?: string;
  pressed?: boolean;
  shortcut?: string;
  items?: CardActionItem[];
  successMessage?: string;
  errorMessage?: string;
}

/** Outcome shown inside the card after an action. */
export interface CardActionResult {
  status: 'success' | 'error';
  message: string;
  /** Milliseconds until the card reverts; 0 or missing keeps the result. */
  duration?: number;
  /** Keeps the actions disabled while the result is shown. */
  locked?: boolean;
}

export type CardActionSource = 'pointer' | 'keyboard' | 'shortcut' | 'menu';

export type Emit = <T>(
  name: string,
  detail: T,
  options?: { cancelable?: boolean },
) => boolean;

/** What the actions need from the card. */
export interface CardActionsHost extends HTMLElement {
  primaryAction: CardAction | undefined;
  secondaryActions: CardAction[];
  maxVisibleActions: number;
  confirmDestructive: boolean;
  confirmTimeout: number;
  actionLoading: string[];
  actionDisabled: string[];
  actionShortcut: Record<string, string>;
  shortcutHints: boolean;
  busy: boolean;
  actionsDisabled: boolean;
  disabled: boolean;
  fullWidthAction: boolean;
  actionResult: CardActionResult | undefined;
  requestUpdate(): void;
  readonly updateComplete: Promise<boolean>;
}

export interface CardActionsDeps {
  emit: Emit;
  message: (key: string, values?: Record<string, string | number>) => string;
  navigate: (url: string, newTab: boolean) => void;
  /** The card lays out right-to-left. */
  rtl: () => boolean;
  /** The primary action is rendered after the secondary ones. */
  primaryLast: () => boolean;
  announce: (text: string) => void;
  name: () => string;
  /** The card itself is loading or pending. */
  blocked: () => boolean;
  uid: () => string;
}

export interface Shortcut {
  key: string;
  ctrl: boolean;
  alt: boolean;
  shift: boolean;
  meta: boolean;
  mod: boolean;
  label: string;
  aria: string;
}

export interface MenuEntry {
  action: CardAction;
  parent?: CardAction;
}
