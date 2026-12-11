import { devWarn, setDevMode } from '../../base/dev-warn.js';

/** Every development warning WarToast can print, with a stable code. */
export const WARNINGS = {
  'WT-W001': 'Unknown toast type; "neutral" is used.',
  'WT-W002': 'Invalid duration; the default is used.',
  'WT-W003': 'A lifecycle hook failed or timed out; the toast continues.',
  'WT-W004': 'HTML mode was asked without a sanitizer; text is shown.',
  'WT-W005': 'An action link used a blocked URL scheme.',
  'WT-W006': 'A template name is not registered.',
  'WT-W007': 'A render function threw; the plain text is shown.',
  'WT-W008': 'A headless render did not apply getRootProps().',
  'WT-W009': 'renderActions bound no action through the helpers.',
  'WT-W010': 'A custom sanitizer failed; text is shown.',
  'WT-W011': 'A listener or storage callback threw.',
  'WT-W012': 'A built-in type cannot be replaced.',
  'WT-W014':
    'A custom transition animates layout properties; use transform and opacity.',
  'WT-W013': 'The portal target could not be resolved; document.body is used.',
  'WT-D001': 'The option "timeout" is deprecated; use "duration".',
  'WT-D002': 'The option "closable" is deprecated; use "closeButton".',
  'WT-D003': 'The option "sticky" is deprecated; use "persistent".',
  'WT-D004': 'The option "onClose" is deprecated; use "onRemoved".',
  'WT-D005': 'The option "kind" is deprecated; use "type".',
  'WT-S001':
    'The "style" option writes inline styles; keep it to token overrides.',
  'WT-S002':
    'A custom sanitizer is in use; its output is still checked against the allowlist.',
  'WT-S003': 'An action link uses http: instead of https:.',
} as const;

export type WarToastWarningCode = keyof typeof WARNINGS;

export interface WarToastWarning {
  code: WarToastWarningCode;
  message: string;
}

export type WarToastWarningMode =
  'console' | 'error' | 'silent' | ((warning: WarToastWarning) => void);

interface Settings {
  warnings: WarToastWarningMode;
  ignoreWarnings: readonly WarToastWarningCode[];
  onWarning?: (warning: WarToastWarning) => void;
}

const settings: Settings = { warnings: 'console', ignoreWarnings: [] };
const seen = new Set<string>();

/** Chooses what happens to warnings: print, throw, ignore, or call your handler. */
export function configureWarToast(input: Partial<Settings>): void {
  Object.assign(settings, input);
  seen.clear();
}

function production(): boolean {
  const env = (
    globalThis as { process?: { env?: Record<string, string | undefined> } }
  ).process?.env;
  return env?.['NODE_ENV'] === 'production';
}

/** Reports a warning once per code and message. Never runs in production builds. */
export function warnOnce(code: WarToastWarningCode, message: string): void {
  if (production() || settings.ignoreWarnings.includes(code)) return;
  const key = `${code}:${message}`;
  if (seen.has(key)) return;
  seen.add(key);
  const warning = { code, message };
  settings.onWarning?.(warning);
  const mode = settings.warnings;
  if (typeof mode === 'function') mode(warning);
  else if (mode === 'error') throw new Error(`[${code}] ${message}`);
  else if (mode === 'console') devWarn('war-toast', `${code} ${message}`);
}

/** Reports a warning every time. Same rules as `warnOnce`. */
export function warnToast(code: WarToastWarningCode, message: string): void {
  seen.delete(`${code}:${message}`);
  warnOnce(code, message);
}

/** Turns development warnings on for WarToast and every other WarUI component. */
export function setToastDevMode(enabled: boolean): void {
  setDevMode(enabled);
}
