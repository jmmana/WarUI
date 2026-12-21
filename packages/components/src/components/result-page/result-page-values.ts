import { type WarResultPageMessages } from './result-page-messages.js';
import { type WarResultPageStatus, type WarResultPagePreset } from './result-page-types.js';

export const STATUSES = ['success', 'error', 'warning', 'info'] as const;

export const PRESETS = [
  '404',
  '403',
  '401',
  '500',
  'empty',
  'offline',
  'maintenance',
] as const;

export const ICON_SIZES: Readonly<Record<string, string>> = {
  sm: '2rem',
  md: '4rem',
  lg: '5rem',
  xl: '7rem',
};

export const PRESET_DEFAULTS: Readonly<
  Record<
    WarResultPagePreset,
    {
      status: WarResultPageStatus;
      code: string;
      key: keyof WarResultPageMessages;
    }
  >
> = {
  '404': { status: 'info', code: '404', key: 'notFound' },
  '403': { status: 'warning', code: '403', key: 'forbidden' },
  '401': { status: 'warning', code: '401', key: 'unauthorized' },
  '500': { status: 'error', code: '500', key: 'serverError' },
  empty: { status: 'info', code: '', key: 'empty' },
  offline: { status: 'warning', code: '', key: 'offline' },
  maintenance: { status: 'info', code: '', key: 'maintenance' },
};

export const ICON_PATHS: Readonly<Record<WarResultPageStatus, string>> = {
  success: 'M7.5 12.5l3 3 6-7',
  error: 'M8.5 8.5l7 7M15.5 8.5l-7 7',
  warning: 'M12 7v6M12 16.5v.5',
  info: 'M12 11v6M12 7v.5',
};

/**
 * Reads the `show-icon` attribute: only the text `false` hides the icon.
 * @exception define-time: the browser reads attributes synchronously when the element upgrades, before any lazy module can download.
 */
export function convertShowIcon(value: string | null): boolean {
  return value !== 'false';
}
