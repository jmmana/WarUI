import { LiveRegionController } from '../../controllers/live-region.js';
import type { WarElement } from '../../base/war-element.js';
import type { WarRating } from './war-rating.js';

/** Every private member the chain classes of the rating share. */
export interface RatingHostInternals {
  reduced: boolean;
  stamp: number;
  loadedLocale: string | undefined;
  hover: number | null;
  resolvedTheme: string;
  themeApplied: boolean;
  customIcon: Element | null;
  iconObserver: MutationObserver | undefined;
  commit: (next: unknown) => void;
  setHover: (hoverValue: number | null) => void;
  scale: number;
  fromDefault: boolean;
  syncHostAttrs: () => void;
  readonly live: LiveRegionController;
  message: (key: string, values?: Readonly<Record<string, string | number>>) => string;
  interactive: boolean;
  num: (value: number) => string;
  groupName: () => string;
  warnedName: boolean;
  customLabel: (step: number, max: number) => string;
  onPointerMove: (index: number, event: MouseEvent) => void;
  onClick: (index: number, event: MouseEvent) => void;
  effectiveDensity: "compact" | "comfortable" | "spacious";
  valueText: (value: number, max: number) => string;
  onKeyDown: (event: KeyboardEvent) => void;
  refreshIcon: () => void;
  unwatchLocale: (() => void) | undefined;
  readonly handleLocaleChange: () => void;
  unwatchConfig: (() => void) | undefined;
  unwatchProvider: (() => void) | undefined;
  syncTheme: () => void;
  unwatchRegistry: (() => void) | undefined;
  unwatchTheme: (() => void) | undefined;
  watchIcon: () => void;
  motionQuery: MediaQueryList | undefined;
  readonly onMotionChange: (event: { matches: boolean; }) => void;
  syncCatalog: () => void;
  derived: number | undefined;
  flagged: boolean;
}

/** The element with its private members visible to the base classes. */
export type RatingHost = Pick<WarRating, keyof WarRating> & RatingHostInternals;

/** Returns the element typed with its private members, for the base classes only. */
export function getRatingHost(element: WarElement): RatingHost {
  return element as unknown as RatingHost;
}
