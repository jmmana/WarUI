import type { WarSize } from '../../base/variants.js';
import type { PhysicalDirection } from './fab-dial.js';
import type { FabEffective } from './fab-placement.js';

export const FAB_SIZES = ['sm', 'md', 'lg'] as const satisfies readonly WarSize[];

export const FAB_COLORS = ['primary', 'secondary', 'surface', 'tonal'] as const;

export const TOOLTIP_PLACEMENTS = ['top', 'bottom', 'start', 'end'] as const;

export const MAX_ELEVATION = 3;

export const DEFAULT_ELEVATION = 2;

export const MIN_SIZE_PX = 24;

export const MAX_SIZE_PX = 160;

export const MAX_TOOLTIP_DELAY_MS = 5000;

export const DEFAULT_TOOLTIP_DELAY_MS = 500;

export const LONG_PRESS_MS = 500;

export const LONG_PRESS_VISIBLE_MS = 2000;

export const DEFAULT_BADGE_MAX = 99;

export const DEFAULT_STAGGER_MS = 40;

export const MAX_STAGGER_MS = 500;

export const TYPEAHEAD_RESET_MS = 500;

export const MOVE_SHORTCUTS = 'Alt+ArrowUp Alt+ArrowDown Alt+ArrowLeft Alt+ArrowRight';

export const ARROWS: Record<PhysicalDirection, string> = {
  up: 'ArrowUp',
  down: 'ArrowDown',
  left: 'ArrowLeft',
  right: 'ArrowRight',
};

export const OPPOSITE: Record<PhysicalDirection, PhysicalDirection> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};

export const NO_PLACEMENT: FabEffective = {
  position: undefined,
  offset: { x: 16, y: 16 },
  size: undefined,
  extended: undefined,
  hidden: false,
};
