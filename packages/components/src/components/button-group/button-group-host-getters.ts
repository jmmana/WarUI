import type { WarButtonGroupSplitItem } from './button-group-toolbar.js';
import type { WarButtonGroupClock } from './button-group-reliability.js';

/** Private getters of WarButtonGroup. */
export interface ButtonGroupHostGetters {
  readonly ownLocale: string | undefined;
  readonly wrapping: boolean;
  readonly stacked: boolean;
  readonly axis: "x" | "y";
  readonly textDirection: "ltr" | "rtl";
  readonly joined: boolean;
  readonly hasMenuContent: boolean;
  readonly splitItems: readonly WarButtonGroupSplitItem[];
  readonly hasMenuTrigger: boolean;
  readonly isRoving: boolean;
  readonly isShortcutsEnabled: boolean;
  readonly hasHeaderContent: boolean;
  readonly hasTooltipContent: boolean;
  readonly overflowActive: boolean;
  readonly trailing: ("overflow" | "menu" | "clear")[];
  readonly clearVisible: boolean;
  readonly activeClock: WarButtonGroupClock;
  readonly effectiveBudget: number;
}
