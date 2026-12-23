import { clamp,enumOr } from '../../base/variants.js';
import { type WarSpinnerRoleMode } from './spinner-a11y.js';
import { SPINNER_MODES,type WarSpinnerMode } from './spinner-reliability-clock.js';

/** Detail payload of `war-spinner-diagnostics`. */
export interface WarSpinnerDiagnosticsEventDetail {
  code: string;
  message: string;
  warnings: readonly string[];
}

/** Serializable snapshot of a `WarSpinner` instance's runtime state. */
export interface WarSpinnerState {
  spinning: boolean;
  presented: boolean;
  running: boolean;
  paused: boolean;
  pageHidden: boolean;
  determinate: boolean;
  mode: WarSpinnerMode;
  variant: string;
  kind: string;
  value: number;
  min: number;
  max: number;
  percent: number;
  label: string;
  role: string | null;
  slowHintShown: boolean;
  stalled: boolean;
  connected: boolean;
}

/** Local diagnostic report returned by `spinner.diagnostics()`. */
export interface WarSpinnerDiagnostics {
  warnings: readonly string[];
  activeTimers: number;
  shadowNodes: number;
  adoptedStyleSheets: number;
  inlineStyleTags: number;
  cspCompliant: boolean;
  state: WarSpinnerState;
}

/** Structured configuration warning returned by `validateSpinnerConfig()`. */
export interface WarSpinnerDiagnostic {
  code: string;
  message: string;
}

/** Inputs inspected by `validateSpinnerConfig()`. */
export interface WarSpinnerDiagnosticInput {
  type: string;
  mode: WarSpinnerMode;
  size: string;
  value: unknown;
  hasValueAttr: boolean;
  determinate: boolean;
  blockInteraction: boolean;
  hasBlockInteractionAttr: boolean;
  stallTimeoutMs: unknown;
  hasStallTimeoutAttr: boolean;
  decorative: boolean;
  cancelable: boolean;
  announce: boolean;
  roleMode: WarSpinnerRoleMode;
}

/** Sanitizes a numeric or numeric-string value into `[min, max]`, falling back safely on `NaN`/infinities/`null`/`undefined`. */
export function sanitizeSpinnerValue(
  raw: unknown,
  min = 0,
  max = 100,
): number {
  const low = Number.isFinite(min) ? min : 0;
  const high = Number.isFinite(max) ? Math.max(low, max) : Math.max(low, 100);
  if (raw === null || raw === undefined || raw === '') return low;
  const parsed =
    typeof raw === 'number'
      ? raw
      : typeof raw === 'string' && raw.trim() !== ''
        ? Number(raw)
        : Number.NaN;
  return clamp(parsed, low, high, low);
}

/** Normalizes `mode` to `'inline' | 'overlay' | 'fullscreen'`. */
export function normalizeSpinnerMode(value: unknown): WarSpinnerMode {
  return enumOr(value, SPINNER_MODES, 'inline');
}

/** Returns true unless running under an explicit production `NODE_ENV`. */
export function isSpinnerDevEnvironment(): boolean {
  const env = (
    globalThis as { process?: { env?: { NODE_ENV?: string } } }
  ).process?.env;
  return env?.NODE_ENV !== 'production';
}

export { getSpinnerConfigFindings as validateSpinnerConfig } from './spinner-config-check.js';

/** Audits Shadow DOM stylesheet and inline `<style>` usage for strict CSP compliance. */
export function auditSpinnerCsp(element: HTMLElement): {
  adoptedStyleSheets: number;
  inlineStyleTags: number;
  shadowNodes: number;
  cspCompliant: boolean;
} {
  const root = element.shadowRoot;
  if (!root) {
    return {
      adoptedStyleSheets: 0,
      inlineStyleTags: 0,
      shadowNodes: 0,
      cspCompliant: true,
    };
  }
  const adoptedStyleSheets = Array.isArray(root.adoptedStyleSheets)
    ? root.adoptedStyleSheets.length
    : 0;
  const inlineStyleTags = root.querySelectorAll('style').length;
  const shadowNodes = root.querySelectorAll('*').length;
  return {
    adoptedStyleSheets,
    inlineStyleTags,
    shadowNodes,
    cspCompliant: inlineStyleTags === 0,
  };
}

/** Reference state descriptor for visual regression & reliability suites. */
export interface WarSpinnerReferenceState {
  id: string;
  description: string;
  props: Readonly<Record<string, unknown>>;
}

/** Standard reference states covering core spinner modes, types and edge cases. */
export const WAR_SPINNER_REFERENCE_STATES: readonly WarSpinnerReferenceState[] =
  [
    { id: 'default', description: 'Default ring', props: { label: 'Loading' } },
    {
      id: 'idle',
      description: 'Paused / non-spinning',
      props: { spinning: false, label: 'Paused' },
    },
    {
      id: 'determinate',
      description: 'Determinate 60%',
      props: { determinate: true, value: 60, showValue: true, label: 'Upload' },
    },
    {
      id: 'dots',
      description: 'Dots variant',
      props: { type: 'dots', label: 'Syncing' },
    },
    {
      id: 'bars',
      description: 'Bars variant',
      props: { type: 'bars', label: 'Processing' },
    },
    {
      id: 'pulse',
      description: 'Pulse variant',
      props: { type: 'pulse', label: 'Listening' },
    },
    {
      id: 'overlay',
      description: 'Container-scoped overlay',
      props: { mode: 'overlay', label: 'Refreshing panel' },
    },
    {
      id: 'cancelable',
      description: 'Cancelable spinner',
      props: { cancelable: true, label: 'Exporting' },
    },
  ];
