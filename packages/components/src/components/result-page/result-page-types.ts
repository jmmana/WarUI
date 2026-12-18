import { STATUSES, PRESETS } from './result-page-values.js';
import { text } from './result-page-format.js';

export type WarResultPageStatus = (typeof STATUSES)[number];

export type WarResultPagePreset = (typeof PRESETS)[number];

export type WarResultPageLayout = 'centered' | 'compact';

export type WarResultPageVariant = 'plain' | 'card' | 'banner';

export type WarResultPageTheme = 'auto' | 'light' | 'dark' | 'high-contrast';

export type WarResultPageDensity = 'compact' | 'comfortable' | 'spacious';

export type WarResultPageAlign = 'center' | 'start' | 'end' | 'stretch';

export type WarResultPageLive = 'auto' | 'off';

export interface WarResultPageAction {
  id?: string;
  label: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  disabled?: boolean;
  loading?: boolean;
  /** Renders a link instead of a button. `javascript:` and `data:` URLs are refused. */
  href?: string;
  target?: string;
  rel?: string;
  /** Decorative text icon, for example an arrow. */
  icon?: string;
  /** Returned untouched in the `war-action` detail. */
  payload?: unknown;
}

export interface WarResultPageMeta {
  label: string;
  value: string | number;
}

export interface WarResultPageActionDetail {
  id: string;
  index: number;
  label: string;
  payload: unknown;
}

export interface WarResultPageStatusDetail {
  status: WarResultPageStatus;
  previous: WarResultPageStatus;
  preset: WarResultPagePreset | '';
}

export interface WarResultPageDetailsDetail {
  expanded: boolean;
}

export interface WarResultPageCopyDetail {
  code: string;
  copied: boolean;
}

export interface WarResultPageWarningDetail {
  message: string;
}
