import type { WarPivotGridIconDefinition } from './pivot-rules-types.js';

export const ICON_SETS: Record<
  string,
  Record<string, WarPivotGridIconDefinition>
> = {
  arrows: {
    up: { path: 'M12 4 4 14h5v6h6v-6h5z', label: 'Up' },
    side: { path: 'M4 10h16v4H4z', label: 'Flat' },
    down: { path: 'M12 20 20 10h-5V4H9v6H4z', label: 'Down' },
  },
  traffic: {
    good: { path: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z', label: 'Good' },
    warn: { path: 'M12 3 2 21h20z', label: 'Warning' },
    bad: { path: 'M4 4h16v16H4z', label: 'Bad' },
  },
};


export function registerIconSet(
  name: string,
  icons: Record<string, WarPivotGridIconDefinition>,
): void {
  ICON_SETS[name] = { ...icons };
}
