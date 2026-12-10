import type { WarStepper } from './war-stepper.js';
import type { WarStepperStep } from './stepper-model.js';

export interface WarStepperStepHandle {
  id: string;
  label: string;
  status: string;
  isDisabled(): boolean;
  isCompleted(): boolean;
  hasError(): boolean;
  isValidating(): boolean;
  getErrorText(): string;
}

/** High-level queries and actions, so tests read like user intent. */
export class WarStepperHarness {
  constructor(readonly stepper: WarStepper) {}

  getSteps(): WarStepperStepHandle[] {
    return this.stepper.steps.map((step, index) =>
      this.handle(step.id ?? String(index)),
    );
  }

  getStep(id: string): WarStepperStepHandle {
    return this.handle(id);
  }

  getActiveIndex(): number {
    return this.stepper.getState().active;
  }

  async selectStep(id: string): Promise<boolean> {
    const done = await this.stepper.goTo(id, 'programmatic');
    await this.stepper.updateComplete;
    return done;
  }

  async next(): Promise<boolean> {
    const done = await this.stepper.next();
    await this.stepper.updateComplete;
    return done;
  }

  async back(): Promise<boolean> {
    const done = await this.stepper.back();
    await this.stepper.updateComplete;
    return done;
  }

  /** True while an asynchronous validator or guard runs. */
  isValidating(): boolean {
    return this.stepper.getState().pending;
  }

  /** Resolves once the stepper shows `id`, or throws after `timeoutMs`. */
  async waitForStep(id: string, timeoutMs = 2000): Promise<void> {
    const deadline = Date.now() + timeoutMs;
    while (this.stepper.getState().id !== id) {
      if (Date.now() > deadline)
        throw new Error(`Step "${id}" was not reached within ${timeoutMs}ms.`);
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    await this.stepper.updateComplete;
  }

  private handle(id: string): WarStepperStepHandle {
    const { stepper } = this;
    const index = stepper.steps.findIndex(
      (step, i) => (step.id ?? String(i)) === id,
    );
    const step = stepper.steps[index];
    const status = (): string => stepper.statusOf(index);
    return {
      id,
      label: step?.label ?? '',
      get status() {
        return status();
      },
      isDisabled: () => status() === 'disabled' || !!step?.disabled,
      isCompleted: () => status() === 'completed',
      hasError: () => status() === 'error',
      isValidating: () => status() === 'loading' || stepper.getState().pending,
      getErrorText: () =>
        stepper
          .getErrors()
          .filter((error) => error.step === id)
          .map((error) => error.message)
          .join('; '),
    };
  }
}

export interface WarStepFixtureOptions {
  count?: number;
  /** Zero-based indices of optional steps. */
  optional?: number[];
  /** Zero-based indices of steps in an error state. */
  error?: number[];
  labelLength?: 'short' | 'long' | 'very long';
  seed?: number;
  preset?: 'checkout' | 'onboarding' | 'wizard';
}

const WORDS: Record<NonNullable<WarStepFixtureOptions['preset']>, string[]> = {
  checkout: ['Cart', 'Shipping', 'Payment', 'Review', 'Confirmation'],
  onboarding: ['Welcome', 'Profile', 'Team', 'Preferences', 'Done'],
  wizard: ['Choose', 'Configure', 'Connect', 'Verify', 'Finish'],
};

const FILLER = [
  'with additional details',
  'including every supporting document that the reviewer asked for',
];

/** Deterministic step data for tests and stories; the same seed gives the same steps. */
export function createStepFixtures(
  options: WarStepFixtureOptions = {},
): WarStepperStep[] {
  const {
    count = 5,
    optional = [],
    error = [],
    labelLength = 'short',
    preset = 'checkout',
  } = options;
  let state = (options.seed ?? 1) >>> 0 || 1;
  const random = (): number => {
    // mulberry32
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const words = WORDS[preset];
  return Array.from({ length: count }, (_, index) => {
    const base = words[index % words.length]!;
    const suffix =
      labelLength === 'short'
        ? ''
        : ` ${FILLER[labelLength === 'long' ? 0 : 1]}`;
    const round = Math.floor(index / words.length);
    const step: WarStepperStep = {
      id: `step-${index + 1}`,
      label: `${base}${round ? ` ${round + 1}` : ''}${suffix}`,
      description: `Step ${index + 1}, ${Math.round(random() * 9 + 1)} minutes`,
    };
    if (optional.includes(index)) step.optional = true;
    if (error.includes(index)) step.error = `${base} needs attention`;
    return step;
  });
}

export interface WarStepperLocators {
  step(id: string): string;
  activeStep(): string;
  nextButton(): string;
  backButton(): string;
  errorFor(id: string): string;
}

/**
 * CSS selectors for the parts of a stepper. `role` names the query a
 * role-based runner would use; `testid` uses `data-testid` with a prefix.
 */
export function warStepperLocators(
  options: { strategy?: 'role' | 'testid'; testIdPrefix?: string } = {},
): WarStepperLocators {
  const prefix = options.testIdPrefix ?? 'war-stepper';
  if (options.strategy === 'testid')
    return {
      step: (id) => `[data-testid="${prefix}-step-${id}"]`,
      activeStep: () => `[data-testid^="${prefix}-step-"][aria-current="step"]`,
      nextButton: () => `[data-testid="${prefix}-next"]`,
      backButton: () => `[data-testid="${prefix}-back"]`,
      errorFor: (id) => `[data-testid="${prefix}-error-${id}"]`,
    };
  return {
    step: (id) => `[part~="header"][data-header="${id}"]`,
    activeStep: () =>
      '[part~="header"][aria-current="step"], [part~="header"][aria-selected="true"]',
    nextButton: () => '[part~="actions"] button.primary',
    backButton: () => '[part~="actions"] button:first-child',
    errorFor: () => '[part~="errors"]',
  };
}
