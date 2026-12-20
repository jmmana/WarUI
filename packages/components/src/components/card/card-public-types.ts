export type {
  BrandOptions,
  CardTokenInfo,
  CardTokenReport,
  WarCardDensity,
  WarCardTheme,
} from './card-theme.js';

export type {
  CardAction,
  CardActionItem,
  CardActionResult,
} from './card-actions.js';

/** Result of `getAccessibilitySnapshot()`; plain data that survives `JSON.stringify`. */
export interface CardAccessibilitySnapshot {
  testId: string | null;
  role: string;
  name: string;
  disabled: boolean;
  selected: boolean | null;
  checked: boolean | null;
  expanded: boolean | null;
  busy: boolean;
  focusable: boolean;
  tabIndex: number | null;
  focusableChildren: Array<{
    tag: string;
    role: string | null;
    name: string;
    testId: string | null;
    tabIndex: number;
  }>;
}

let counter = 0;
