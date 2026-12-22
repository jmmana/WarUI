export const DENSITIES = ['compact', 'comfortable', 'spacious'] as const;

export const POSITIONS = ['start', 'end', 'top', 'bottom'] as const;

export const SURFACES = ['flat', 'gradient'] as const;

export const severityMessages = {
  info: 'alertInfo',
  success: 'alertSuccess',
  warning: 'alertWarning',
  error: 'alertError',
  neutral: 'alertNeutral',
} as const;

export const defaultTrue = {
  fromAttribute: (value: string | null) => value !== 'false',
  toAttribute: (value: boolean) => (value ? null : 'false'),
};
