import type { WarToggleButton } from '../war-toggle-button.js';

/** Members of WarToggleButton that stay private to applications but are shared with its features. */
export interface ToggleButtonInternals {
  pressedState: boolean;
  history: unknown[];
  badge: unknown;
  badgeVariant: unknown;
  shortcut: string | undefined;
  effectiveLocale: string;
  trackHistory: boolean;
}

export type ToggleButtonHost = WarToggleButton;
