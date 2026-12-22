import type { WarStackDensity } from './stack-geometry.js';
import type { WarStackVariant } from './stack-types.js';

/** Constants, attribute converters and presets shared by the parts of WarStack. */
export const DEFAULT_GAP = 'md';
export const ROLES = ['group', 'list', 'region'] as const;
export const FOCUSABLE =
  'a[href],button,input,select,textarea,summary,[tabindex],[contenteditable="true"]';

export const trueByDefault = {
  fromAttribute: (value: string | null): boolean =>
    value === null || value.trim().toLowerCase() !== 'false',
  toAttribute: (value: boolean): string => String(value),
};
export const DEFAULT_DENSITY: WarStackDensity = 'comfortable';

export interface Preset {
  axis?: string;
  gap?: string;
  align?: string;
  justify?: string;
  divider?: boolean;
}

export const PRESETS: Record<WarStackVariant, Preset> = {
  plain: {},
  card: { gap: 'md', divider: true },
  toolbar: { axis: 'row', gap: 'sm', align: 'center' },
};
export const PRESETTABLE = new Set(['axis', 'gap', 'align', 'justify', 'divider']);

export const round = (value: number): number => Math.round(value * 100) / 100;


/** Flag, run by the default mount. @exception default-path */
export const flag = {
  fromAttribute: (value: string | null): boolean =>
    value !== null && value.trim().toLowerCase() !== 'false',
  toAttribute: (value: boolean): string | null => (value ? '' : null),
};
