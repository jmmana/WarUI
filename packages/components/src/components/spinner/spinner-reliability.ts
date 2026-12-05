import { clamp, enumOr } from '../../base/variants.js';
import {
  Announcer,
  DEFAULT_ANNOUNCE_INTERVAL_MS,
  formatValueText,
  milestoneFor,
  parseRoleMode,
  type WarSpinnerRoleMode,
} from './spinner-a11y.js';
import { fractionOf } from './spinner-shared.js';

/** Display modes supported by `WarSpinner`. */
export const SPINNER_MODES = ['inline', 'overlay', 'fullscreen'] as const;
export type WarSpinnerMode = (typeof SPINNER_MODES)[number];

/** Spinner drawing types that do not render a determinate progress arc. */
export const INDETERMINATE_ONLY_TYPES = [
  'dots',
  'bars',
  'pulse',
  'orbit',
  'text',
] as const;

/** A clock abstraction used for deterministic tests and headless controllers. */
export interface WarSpinnerClock {
  now(): number;
  setTimeout(callback: () => void, delay: number): unknown;
  clearTimeout(handle: unknown): void;
}

/** Default clock delegating to runtime globals so fake timers work transparently. */
export const systemSpinnerClock: WarSpinnerClock = {
  now: () => Date.now(),
  setTimeout: (callback, delay) => globalThis.setTimeout(callback, delay),
  clearTimeout: (handle) =>
    globalThis.clearTimeout(handle as ReturnType<typeof setTimeout>),
};

/** Manual deterministic clock for unit tests and live demos. */
export function createSpinnerFakeClock(start = 0): WarSpinnerClock & {
  tick(ms: number): void;
  readonly pending: number;
} {
  let current = start;
  let next = 1;
  const queue = new Map<number, { at: number; callback: () => void }>();
  return {
    now: () => current,
    setTimeout(callback, delay) {
      const id = next;
      next += 1;
      queue.set(id, {
        at: current + Math.max(0, Number(delay) || 0),
        callback,
      });
      return id;
    },
    clearTimeout(handle) {
      queue.delete(handle as number);
    },
    get pending() {
      return queue.size;
    },
    tick(ms) {
      const target = current + Math.max(0, ms);
      for (;;) {
        let due: [number, { at: number; callback: () => void }] | undefined;
        for (const entry of queue) {
          if (entry[1].at <= target && (!due || entry[1].at < due[1].at))
            due = entry;
        }
        if (!due) break;
        queue.delete(due[0]);
        current = Math.max(current, due[1].at);
        due[1].callback();
      }
      current = target;
    },
  };
}

/** Detail payload of `war-spinner-stall`. */
export interface WarSpinnerStallDetail {
  elapsedMs: number;
  value: number | undefined;
}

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

/**
 * Pure dev-mode configuration validator for `WarSpinner`.
 * Detects common integration mistakes without side effects.
 */
export function validateSpinnerConfig(
  input: WarSpinnerDiagnosticInput,
): WarSpinnerDiagnostic[] {
  const findings: WarSpinnerDiagnostic[] = [];
  const hasExplicitValue =
    input.hasValueAttr ||
    (typeof input.value === 'number' &&
      Number.isFinite(input.value) &&
      input.value !== 0);
  if (
    hasExplicitValue &&
    (INDETERMINATE_ONLY_TYPES as readonly string[]).includes(input.type)
  ) {
    findings.push({
      code: 'value-on-indeterminate-type',
      message: `\`value\` was passed on \`type="${input.type}"\`, which does not render a determinate arc; use \`type="ring"\` with \`determinate\` for progress.`,
    });
  }
  if (
    input.mode === 'inline' &&
    input.hasBlockInteractionAttr &&
    input.blockInteraction
  ) {
    findings.push({
      code: 'block-interaction-inline',
      message:
        '`blockInteraction="true"` has no effect on `mode="inline"`; set `mode="overlay"` or `mode="fullscreen"`.',
    });
  }
  if (
    (input.hasStallTimeoutAttr || input.stallTimeoutMs !== undefined) &&
    (typeof input.stallTimeoutMs !== 'number' ||
      !Number.isFinite(input.stallTimeoutMs) ||
      input.stallTimeoutMs <= 0)
  ) {
    findings.push({
      code: 'invalid-stall-timeout',
      message: `\`stallTimeoutMs\` must be a positive finite number in milliseconds (received ${String(input.stallTimeoutMs)}).`,
    });
  }
  if (input.decorative && input.cancelable) {
    findings.push({
      code: 'decorative-cancel',
      message:
        'a decorative spinner hides its cancel button from assistive technology; remove `decorative` or `cancelable`.',
    });
  }
  if (input.decorative && input.announce) {
    findings.push({
      code: 'decorative-announce',
      message: '`announce` has no effect on a decorative spinner.',
    });
  }
  if (input.announce && input.size === 'xs') {
    findings.push({
      code: 'xs-announce',
      message: '`announce` has no effect on `size="xs"`.',
    });
  }
  if (!input.decorative && input.roleMode === 'none') {
    findings.push({
      code: 'role-none',
      message:
        '`role="none"` removes the spinner from the accessibility tree; use `decorative` when the busy state is announced elsewhere.',
    });
  }
  return findings;
}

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

/** Ergonomic Shadow-DOM-piercing test driver for `<war-spinner>`. */
export interface WarSpinnerDriver {
  readonly element: HTMLElement;
  isSpinning(): boolean;
  isDeterminate(): boolean;
  getMode(): WarSpinnerMode;
  getRole(): string | null;
  getValue(): number | null;
  getValueText(): string;
  getLabel(): string;
  hasSlowHint(): boolean;
  getSlowHint(): string;
  getAnnouncement(): string;
  getCancelButton(): HTMLButtonElement | null;
  cancel(): boolean;
  describe(): string;
  assertSpinning(expected?: boolean): void;
  assertValue(expected: number): void;
  assertValueText(expected: string | RegExp): void;
  assertLabel(expected: string | RegExp): void;
  assertSlowHint(expected?: boolean): void;
}

/**
 * Creates a framework-agnostic test driver (`createSpinnerDriver`) that pierces
 * Shadow DOM cleanly to inspect spinner state and trigger cancellation.
 */
export function createSpinnerDriver(
  target?: string | Element | null,
  root?: ParentNode,
): WarSpinnerDriver {
  const resolveElement = (): HTMLElement => {
    if (target instanceof HTMLElement) return target;
    const container =
      root ?? (typeof document !== 'undefined' ? document : undefined);
    if (!container) {
      throw new Error(
        'createSpinnerDriver(): no document or root container available.',
      );
    }
    const selector = typeof target === 'string' ? target : 'war-spinner';
    const found = container.querySelector(selector);
    if (!(found instanceof HTMLElement)) {
      throw new Error(
        `createSpinnerDriver(): no element matched selector "${selector}".`,
      );
    }
    return found;
  };

  const element = resolveElement();

  const isSpinning = (): boolean => {
    const attr = element.getAttribute('data-war-spinning');
    if (attr !== null) return attr === 'true';
    return element.getAttribute('spinning') !== 'false';
  };

  const isDeterminate = (): boolean => {
    const attr = element.getAttribute('data-war-determinate');
    if (attr !== null) return attr === 'true';
    return element.getAttribute('role') === 'progressbar';
  };

  const getMode = (): WarSpinnerMode =>
    normalizeSpinnerMode(element.getAttribute('data-war-mode'));

  const getRole = (): string | null => element.getAttribute('role');

  const getValue = (): number | null => {
    const raw = element.getAttribute('aria-valuenow');
    if (raw === null) return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : null;
  };

  const getValueText = (): string => {
    const aria = element.getAttribute('aria-valuetext');
    if (aria !== null && aria.trim() !== '') return aria.trim();
    const valueNode = element.shadowRoot?.querySelector('[part="value"]');
    return valueNode?.textContent?.trim() ?? '';
  };

  const getLabel = (): string => {
    const aria = element.getAttribute('aria-label');
    if (aria !== null && aria.trim() !== '') return aria.trim();
    const labelNode = element.shadowRoot?.querySelector('[part="label"]');
    return labelNode?.textContent?.trim() ?? '';
  };

  const getSlowHint = (): string => {
    const hintNode = element.shadowRoot?.querySelector('[part="hint"]');
    return hintNode?.textContent?.trim() ?? '';
  };

  const hasSlowHint = (): boolean => getSlowHint() !== '';

  const getAnnouncement = (): string => {
    const announcer = element.shadowRoot?.querySelector('[part="announcer"]');
    return announcer?.textContent?.trim() ?? '';
  };

  const getCancelButton = (): HTMLButtonElement | null => {
    const button = element.shadowRoot?.querySelector<HTMLButtonElement>(
      'button[part~="cancel"]',
    );
    return button ?? null;
  };

  const cancel = (): boolean => {
    const button = getCancelButton();
    if (!button || button.getAttribute('aria-disabled') === 'true')
      return false;
    button.click();
    return true;
  };

  const describe = (): string =>
    `WarSpinner(spinning=${String(isSpinning())}, value=${String(getValue())}, mode="${getMode()}", label="${getLabel()}")`;

  const assertSpinning = (expected = true): void => {
    const actual = isSpinning();
    if (actual !== expected) {
      throw new Error(
        `Expected spinning=${String(expected)}, received ${String(actual)}. State: ${describe()}`,
      );
    }
  };

  const assertValue = (expected: number): void => {
    const actual = getValue();
    if (actual !== expected) {
      throw new Error(
        `Expected value=${String(expected)}, received ${String(actual)}. State: ${describe()}`,
      );
    }
  };

  const assertValueText = (expected: string | RegExp): void => {
    const actual = getValueText();
    const ok =
      expected instanceof RegExp
        ? expected.test(actual)
        : actual.includes(expected);
    if (!ok) {
      throw new Error(
        `Expected valueText to match ${String(expected)}, received "${actual}". State: ${describe()}`,
      );
    }
  };

  const assertLabel = (expected: string | RegExp): void => {
    const actual = getLabel();
    const ok =
      expected instanceof RegExp
        ? expected.test(actual)
        : actual.includes(expected);
    if (!ok) {
      throw new Error(
        `Expected label to match ${String(expected)}, received "${actual}". State: ${describe()}`,
      );
    }
  };

  const assertSlowHint = (expected = true): void => {
    const actual = hasSlowHint();
    if (actual !== expected) {
      throw new Error(
        `Expected slowHint=${String(expected)}, received ${String(actual)}. State: ${describe()}`,
      );
    }
  };

  return {
    element,
    isSpinning,
    isDeterminate,
    getMode,
    getRole,
    getValue,
    getValueText,
    getLabel,
    hasSlowHint,
    getSlowHint,
    getAnnouncement,
    getCancelButton,
    cancel,
    describe,
    assertSpinning,
    assertValue,
    assertValueText,
    assertLabel,
    assertSlowHint,
  };
}

/** Configuration options for the framework-agnostic headless spinner controller. */
export interface SpinnerControllerOptions {
  spinning?: boolean;
  determinate?: boolean;
  value?: number;
  min?: number;
  max?: number;
  label?: string;
  cancelLabel?: string;
  cancelable?: boolean;
  decorative?: boolean;
  role?: WarSpinnerRoleMode;
  mode?: WarSpinnerMode;
  valueTextTemplate?: string;
  respectReducedMotion?: boolean;
  announce?: boolean;
  announceIntervalMs?: number;
  completionText?: string;
  stallTimeoutMs?: number;
  showElapsedAfterMs?: number;
  slowHintLabel?: string;
  clock?: WarSpinnerClock;
  onStall?: (detail: WarSpinnerStallDetail) => void;
  onCancel?: (detail: { elapsed: number }) => void;
}

/** Public state exposed by `createSpinnerController()`. */
export interface SpinnerControllerState {
  spinning: boolean;
  determinate: boolean;
  value: number;
  min: number;
  max: number;
  fraction: number;
  percent: number;
  label: string;
  valueText: string;
  role: 'progressbar' | 'status' | 'none' | undefined;
  mode: WarSpinnerMode;
  decorative: boolean;
  cancelable: boolean;
  canceled: boolean;
  reducedMotion: boolean;
  stalled: boolean;
  slowHintShown: boolean;
  slowHintText: string;
  announcement: string;
  destroyed: boolean;
}

/** WAI-ARIA and data attributes returned by `controller.getSpinnerProps()`. */
export interface SpinnerControllerAriaProps {
  role?: 'progressbar' | 'status' | 'none';
  'aria-label'?: string;
  'aria-busy'?: 'true' | 'false';
  'aria-hidden'?: 'true';
  'aria-valuemin'?: string;
  'aria-valuemax'?: string;
  'aria-valuenow'?: string;
  'aria-valuetext'?: string;
  'data-war-spinning': 'true' | 'false';
  'data-war-mode': WarSpinnerMode;
  'data-war-determinate': 'true' | 'false';
}

/** Label attributes returned by `controller.getLabelProps()`. */
export interface SpinnerControllerLabelProps {
  id: string;
  'aria-hidden'?: 'true';
  textContent: string;
}

/** Cancel button attributes returned by `controller.getCancelButtonProps()`. */
export interface SpinnerControllerCancelProps {
  type: 'button';
  hidden: boolean;
  disabled: boolean;
  'aria-disabled': 'true' | 'false';
  'aria-label': string;
  onClick: () => void;
}

/** Headless spinner state, progress, stall & ARIA controller returned by `createSpinnerController()`. */
export interface SpinnerController {
  getState(): SpinnerControllerState;
  setState(patch: Partial<SpinnerControllerOptions>): void;
  setValue(value: number): void;
  setSpinning(spinning: boolean): void;
  cancel(): boolean;
  getSpinnerProps(): SpinnerControllerAriaProps;
  getLabelProps(): SpinnerControllerLabelProps;
  getCancelButtonProps(): SpinnerControllerCancelProps;
  subscribe(listener: (state: SpinnerControllerState) => void): () => void;
  destroy(): void;
}

let nextControllerId = 1;

/**
 * Framework-agnostic headless spinner state machine (`SPIN-A09-F12`).
 * Zero CSS dependencies, SSR-safe in Node.js, with full WAI-ARIA prop getters,
 * clamped progress math, reduced-motion detection, debounced live announcements,
 * and stall watchdog support.
 */
export function createSpinnerController(
  initial: SpinnerControllerOptions = {},
): SpinnerController {
  const id = `war-spinner-ctrl-${nextControllerId++}`;
  const clock = initial.clock ?? systemSpinnerClock;
  const subscribers = new Set<(state: SpinnerControllerState) => void>();

  let options: Required<
    Pick<
      SpinnerControllerOptions,
      | 'spinning'
      | 'determinate'
      | 'value'
      | 'min'
      | 'max'
      | 'label'
      | 'cancelLabel'
      | 'cancelable'
      | 'decorative'
      | 'role'
      | 'mode'
      | 'respectReducedMotion'
      | 'announce'
      | 'announceIntervalMs'
      | 'completionText'
      | 'slowHintLabel'
    >
  > & {
    valueTextTemplate?: string;
    stallTimeoutMs?: number;
    showElapsedAfterMs?: number;
    onStall?: (detail: WarSpinnerStallDetail) => void;
    onCancel?: (detail: { elapsed: number }) => void;
  } = {
    spinning: initial.spinning ?? true,
    determinate: initial.determinate ?? false,
    value: initial.value ?? 0,
    min: initial.min ?? 0,
    max: initial.max ?? 100,
    label: initial.label ?? 'Loading',
    cancelLabel: initial.cancelLabel ?? 'Cancel',
    cancelable: initial.cancelable ?? false,
    decorative: initial.decorative ?? false,
    role: parseRoleMode(initial.role),
    mode: normalizeSpinnerMode(initial.mode),
    valueTextTemplate: initial.valueTextTemplate,
    respectReducedMotion: initial.respectReducedMotion ?? true,
    announce: initial.announce ?? false,
    announceIntervalMs: clamp(
      initial.announceIntervalMs,
      0,
      600000,
      DEFAULT_ANNOUNCE_INTERVAL_MS,
    ),
    completionText: initial.completionText ?? 'Complete',
    stallTimeoutMs: initial.stallTimeoutMs,
    showElapsedAfterMs: initial.showElapsedAfterMs,
    slowHintLabel: initial.slowHintLabel ?? 'Still working…',
    onStall: initial.onStall,
    onCancel: initial.onCancel,
  };

  let destroyed = false;
  let canceled = false;
  let stalled = false;
  let slowHintShown = false;
  let announcement = '';
  let startedAt = options.spinning ? clock.now() : undefined;
  let stallTimer: unknown;
  let slowTimer: unknown;
  let lastProgressValue: number | undefined;
  let startSpoken = false;
  let milestoneSpoken = 0;
  let completionSpoken = false;
  let motionMatches = false;
  let motionQuery: MediaQueryList | undefined;

  const announcer = new Announcer((text) => {
    if (destroyed) return;
    announcement = text;
    notify();
  });

  const handleMotionChange = (event: { matches: boolean }): void => {
    motionMatches = Boolean(event.matches);
    notify();
  };

  if (
    typeof globalThis.window !== 'undefined' &&
    typeof globalThis.window.matchMedia === 'function'
  ) {
    try {
      motionQuery = globalThis.window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      );
      motionMatches = Boolean(motionQuery?.matches);
      motionQuery?.addEventListener?.('change', handleMotionChange);
    } catch {
      motionMatches = false;
    }
  }

  const clearStallTimer = (): void => {
    if (stallTimer !== undefined) {
      clock.clearTimeout(stallTimer);
      stallTimer = undefined;
    }
  };

  const clearSlowTimer = (): void => {
    if (slowTimer !== undefined) {
      clock.clearTimeout(slowTimer);
      slowTimer = undefined;
    }
  };

  const computeState = (): SpinnerControllerState => {
    const min = Number.isFinite(options.min) ? options.min : 0;
    const max = Number.isFinite(options.max) ? Math.max(min, options.max) : 100;
    const value = sanitizeSpinnerValue(options.value, min, max);
    const fraction = options.determinate ? fractionOf(value, min, max) : 0;
    const percent = Math.round(fraction * 100);
    const template = options.valueTextTemplate?.trim();
    const valueText = options.determinate
      ? template
        ? formatValueText(template, value, min, max)
        : `${percent}%`
      : template || '';
    const resolvedRole: 'progressbar' | 'status' | 'none' | undefined =
      options.decorative
        ? undefined
        : options.role === 'auto'
          ? options.determinate
            ? 'progressbar'
            : 'status'
          : options.role;
    return {
      spinning: options.spinning && !destroyed,
      determinate: options.determinate,
      value,
      min,
      max,
      fraction,
      percent,
      label: options.label,
      valueText,
      role: resolvedRole,
      mode: options.mode,
      decorative: options.decorative,
      cancelable: options.cancelable,
      canceled,
      reducedMotion: options.respectReducedMotion && motionMatches,
      stalled,
      slowHintShown: slowHintShown && options.spinning,
      slowHintText:
        slowHintShown && options.spinning ? options.slowHintLabel : '',
      announcement,
      destroyed,
    };
  };

  const notify = (): void => {
    const snapshot = computeState();
    for (const listener of [...subscribers]) listener(snapshot);
  };

  const syncStall = (valueChanged: boolean): void => {
    const timeout = options.stallTimeoutMs;
    const enabled =
      !destroyed &&
      options.spinning &&
      typeof timeout === 'number' &&
      Number.isFinite(timeout) &&
      timeout > 0;
    if (!enabled) {
      clearStallTimer();
      stalled = false;
      return;
    }
    if (valueChanged) {
      clearStallTimer();
      stalled = false;
    }
    if (stalled || stallTimer !== undefined) return;
    stallTimer = clock.setTimeout(() => {
      stallTimer = undefined;
      if (destroyed || !options.spinning) return;
      stalled = true;
      const snapshot = computeState();
      const elapsedMs =
        startedAt !== undefined ? Math.max(0, clock.now() - startedAt) : timeout;
      options.onStall?.({
        elapsedMs,
        value: snapshot.determinate ? snapshot.value : undefined,
      });
      notify();
    }, timeout);
  };

  const syncSlowHint = (): void => {
    const after = options.showElapsedAfterMs;
    const enabled =
      !destroyed &&
      options.spinning &&
      typeof after === 'number' &&
      Number.isFinite(after) &&
      after >= 0;
    if (!enabled) {
      clearSlowTimer();
      slowHintShown = false;
      return;
    }
    if (slowHintShown || slowTimer !== undefined) return;
    slowTimer = clock.setTimeout(() => {
      slowTimer = undefined;
      if (destroyed || !options.spinning) return;
      slowHintShown = true;
      notify();
    }, after);
  };

  const syncAnnounce = (): void => {
    if (destroyed || !options.announce || options.decorative) {
      announcer.dispose();
      startSpoken = false;
      milestoneSpoken = 0;
      completionSpoken = false;
      return;
    }
    const interval = clamp(
      options.announceIntervalMs,
      0,
      600000,
      DEFAULT_ANNOUNCE_INTERVAL_MS,
    );
    const snapshot = computeState();
    const complete = (): void => {
      if (completionSpoken) return;
      completionSpoken = true;
      announcer.sayNow(options.completionText);
    };
    if (!snapshot.spinning) {
      announcer.cancelStart();
      if (startSpoken) complete();
      startSpoken = false;
      milestoneSpoken = 0;
      return;
    }
    if (!startSpoken) {
      startSpoken = true;
      completionSpoken = false;
      milestoneSpoken = 0;
      announcer.scheduleStart(options.label || 'Loading', interval);
    }
    if (!snapshot.determinate || completionSpoken) return;
    if (snapshot.percent >= 100) {
      complete();
      return;
    }
    const step = milestoneFor(snapshot.percent);
    if (step > milestoneSpoken) {
      milestoneSpoken = step;
      announcer.say(snapshot.valueText, interval);
    }
  };

  const initialSnap = computeState();
  lastProgressValue = initialSnap.determinate ? initialSnap.value : undefined;
  syncStall(false);
  syncSlowHint();
  syncAnnounce();

  const setState = (patch: Partial<SpinnerControllerOptions>): void => {
    if (destroyed) return;
    const prevSpinning = options.spinning;
    const prevStallTimeout = options.stallTimeoutMs;
    options = {
      ...options,
      ...patch,
      role: patch.role !== undefined ? parseRoleMode(patch.role) : options.role,
      mode:
        patch.mode !== undefined
          ? normalizeSpinnerMode(patch.mode)
          : options.mode,
      announceIntervalMs:
        patch.announceIntervalMs !== undefined
          ? clamp(
              patch.announceIntervalMs,
              0,
              600000,
              DEFAULT_ANNOUNCE_INTERVAL_MS,
            )
          : options.announceIntervalMs,
    };
    if (!prevSpinning && options.spinning) {
      startedAt = clock.now();
      canceled = false;
      stalled = false;
    } else if (prevSpinning && !options.spinning) {
      startedAt = undefined;
      stalled = false;
    }
    const nextSnap = computeState();
    const nextVal = nextSnap.determinate ? nextSnap.value : undefined;
    const valueChanged =
      nextVal !== undefined &&
      lastProgressValue !== undefined &&
      nextVal !== lastProgressValue;
    lastProgressValue = nextVal;
    if (patch.stallTimeoutMs !== undefined && patch.stallTimeoutMs !== prevStallTimeout) {
      clearStallTimer();
      stalled = false;
    }
    syncStall(valueChanged);
    syncSlowHint();
    syncAnnounce();
    notify();
  };

  const setValue = (value: number): void => {
    setState({ value, determinate: true });
  };

  const setSpinning = (spinning: boolean): void => {
    setState({ spinning });
  };

  const cancel = (): boolean => {
    if (destroyed || !options.cancelable || !options.spinning || canceled)
      return false;
    canceled = true;
    const elapsed =
      startedAt !== undefined ? Math.max(0, clock.now() - startedAt) : 0;
    options.onCancel?.({ elapsed });
    notify();
    return true;
  };

  const getSpinnerProps = (): SpinnerControllerAriaProps => {
    const state = computeState();
    const base: SpinnerControllerAriaProps = {
      'data-war-spinning': String(state.spinning) as 'true' | 'false',
      'data-war-mode': state.mode,
      'data-war-determinate': String(state.determinate) as 'true' | 'false',
    };
    if (state.decorative) {
      base['aria-hidden'] = 'true';
      return base;
    }
    if (state.role) base.role = state.role;
    base['aria-busy'] = String(state.spinning) as 'true' | 'false';
    if (state.role === 'none') return base;
    if (state.role === 'progressbar') {
      base['aria-label'] = state.label;
      base['aria-valuemin'] = String(state.min);
      base['aria-valuemax'] = String(state.max);
      if (state.determinate) {
        base['aria-valuenow'] = String(state.value);
        if (state.valueText) base['aria-valuetext'] = state.valueText;
      }
    } else if (state.label) {
      base['aria-label'] = state.label;
      if (state.valueText) base['aria-valuetext'] = state.valueText;
    }
    return base;
  };

  const getLabelProps = (): SpinnerControllerLabelProps => {
    const state = computeState();
    return {
      id: `${id}-label`,
      ...(state.determinate ? { 'aria-hidden': 'true' as const } : {}),
      textContent: state.label,
    };
  };

  const getCancelButtonProps = (): SpinnerControllerCancelProps => {
    const state = computeState();
    const visible = state.cancelable && state.spinning && !state.destroyed;
    return {
      type: 'button',
      hidden: !visible,
      disabled: !visible || state.canceled,
      'aria-disabled': String(!visible || state.canceled) as 'true' | 'false',
      'aria-label': options.cancelLabel,
      onClick: () => {
        cancel();
      },
    };
  };

  const subscribe = (
    listener: (state: SpinnerControllerState) => void,
  ): (() => void) => {
    subscribers.add(listener);
    return () => {
      subscribers.delete(listener);
    };
  };

  const destroy = (): void => {
    if (destroyed) return;
    destroyed = true;
    clearStallTimer();
    clearSlowTimer();
    announcer.dispose();
    motionQuery?.removeEventListener?.('change', handleMotionChange);
    motionQuery = undefined;
    subscribers.clear();
  };

  return {
    getState: computeState,
    setState,
    setValue,
    setSpinning,
    cancel,
    getSpinnerProps,
    getLabelProps,
    getCancelButtonProps,
    subscribe,
    destroy,
  };
}
