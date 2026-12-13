/** Events in the adapter contract; framework lifecycle events are excluded. */
export const warStepperConformanceEvents = [
  'war-before-step-change', 'war-step-change', 'war-validate', 'war-complete',
  'war-skip', 'war-error', 'war-status-change', 'war-transition-start',
  'war-transition-end', 'war-save',
] as const;

/** Versioned, sequential scenario DSL. Await each operation before the next. */
export interface WarStepperConformanceScenario {
  version: 1;
  name: string;
  operations: readonly ('next' | 'back' | 'cancel-next' | 'async-next' | 'finish')[];
}

/** Reference scenarios use three steps and a resolved asynchronous guard. */
export const warStepperConformanceScenarios: readonly WarStepperConformanceScenario[] = [
  { version: 1, name: 'basic', operations: ['next', 'back'] },
  { version: 1, name: 'cancel', operations: ['cancel-next', 'next'] },
  { version: 1, name: 'async guard', operations: ['async-next'] },
  { version: 1, name: 'complete', operations: ['next', 'next', 'finish'] },
];

/** Serializable event entry: sequence is preserved and wall-clock fields removed. */
export interface WarStepperConformanceTrace {
  type: string;
  detail: unknown;
}

/** Canonicalises object order and excludes only time metadata, never business data. */
export function warStepperNormaliseTrace(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(warStepperNormaliseTrace);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b))
      .filter(([key]) => key !== 'timestamp' && key !== 'timeStamp')
      .map(([key, nested]) => [key, warStepperNormaliseTrace(nested)]));
  }
  return value;
}

/** Attaches to real adapter event output. Always dispose when the runner unmounts. */
export function warStepperRecordTrace(target: EventTarget): {
  trace: WarStepperConformanceTrace[];
  dispose(): void;
} {
  const trace: WarStepperConformanceTrace[] = [];
  const record = (event: Event): void => {
    trace.push({ type: event.type, detail: warStepperNormaliseTrace((event as CustomEvent<unknown>).detail) });
  };
  for (const type of warStepperConformanceEvents) target.addEventListener(type, record);
  return { trace, dispose() {
    for (const type of warStepperConformanceEvents) target.removeEventListener(type, record);
  } };
}

/** First divergence with an explicit field path suitable for an accessible table. */
export function warStepperTraceDifference(expected: unknown, actual: unknown, path = '$'): string | null {
  if (Object.is(expected, actual)) return null;
  if (expected && actual && typeof expected === 'object' && typeof actual === 'object') {
    if (Array.isArray(expected) !== Array.isArray(actual)) return path;
    const a = expected as Record<string, unknown>;
    const b = actual as Record<string, unknown>;
    for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (!(key in a) || !(key in b)) return `${path}.${key}`;
      const difference = warStepperTraceDifference(a[key], b[key], `${path}.${key}`);
      if (difference) return difference;
    }
    return null;
  }
  return path;
}

/** Each framework supplies an actual mounted runner; absent runners are unverified. */
export interface WarStepperConformanceRunner {
  adapter: string;
  run(scenario: WarStepperConformanceScenario): Promise<WarStepperConformanceTrace[]>;
}

/** Runs independently timed adapters without comparing wall-clock metadata. */
export async function warStepperCompareAdapters(
  scenario: WarStepperConformanceScenario,
  runners: readonly WarStepperConformanceRunner[],
): Promise<{ adapter: string; status: 'reference' | 'pass' | 'fail'; difference: string | null }[]> {
  if (scenario.version !== 1) throw new Error('Unsupported stepper scenario version');
  const traces = await Promise.all(runners.map((runner) => runner.run(scenario)));
  return runners.map((runner, index) => {
    const difference = index === 0 ? null : warStepperTraceDifference(
      warStepperNormaliseTrace(traces[0]), warStepperNormaliseTrace(traces[index]),
    );
    return { adapter: runner.adapter, status: index === 0 ? 'reference' : difference ? 'fail' : 'pass', difference };
  });
}

/** Executes a reference script on an isolated, mounted Web Component fixture. */
export async function warStepperRunCoreScenario(
  element: import('./war-stepper.js').WarStepper,
  scenario: WarStepperConformanceScenario,
): Promise<WarStepperConformanceTrace[]> {
  if (scenario.version !== 1) throw new Error('Unsupported stepper scenario version');
  element.steps = ['one', 'two', 'three'].map((id) => ({ id, label: id, content: `${id} panel` }));
  element.controlled = false;
  element.linear = false;
  element.transition = 'none';
  element.reset();
  await element.updateComplete;
  const recorder = warStepperRecordTrace(element);
  try {
    for (const operation of scenario.operations) {
      if (operation === 'cancel-next') {
        const cancel = (event: Event): void => event.preventDefault();
        element.addEventListener('war-before-step-change', cancel, { once: true });
        try { await element.next(); } finally { element.removeEventListener('war-before-step-change', cancel); }
      } else if (operation === 'async-next') {
        const index = element.activeStep;
        element.steps = element.steps.map((step, i) => i === index ? { ...step, beforeLeave: async () => { await Promise.resolve(); return true; } } : step);
        await element.updateComplete;
        await element.next();
      } else if (operation === 'finish') await element.finish();
      else if (operation === 'back') await element.back();
      else await element.next();
      await element.updateComplete;
    }
    return recorder.trace;
  } finally { recorder.dispose(); }
}
