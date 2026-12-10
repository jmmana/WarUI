import { afterEach, expect, it, vi } from 'vitest';
import './war-stepper.js';
import {
  WarStepperHarness,
  createStepFixtures,
  warStepperLocators,
} from './stepper-testing.js';
import type { WarStepper } from './war-stepper.js';

afterEach(() => document.body.replaceChildren());

async function mount(
  steps = createStepFixtures({ count: 3 }),
): Promise<WarStepper> {
  const stepper = document.createElement('war-stepper');
  stepper.label = 'Checkout';
  stepper.steps = steps;
  document.body.append(stepper);
  await stepper.updateComplete;
  return stepper;
}

it('A14-F04 the harness reads steps and drives navigation', async () => {
  const harness = new WarStepperHarness(await mount());
  expect(harness.getSteps().map((step) => step.id)).toEqual([
    'step-1',
    'step-2',
    'step-3',
  ]);
  expect(harness.getActiveIndex()).toBe(0);
  expect(await harness.next()).toBe(true);
  expect(harness.getActiveIndex()).toBe(1);
  expect(harness.getStep('step-1').isCompleted()).toBe(true);
  expect(await harness.back()).toBe(true);
  expect(harness.getActiveIndex()).toBe(0);
});

it('A14-F05 fixtures are deterministic and honour optional and error indices', () => {
  const options = { count: 12, optional: [3, 7], error: [5], seed: 4 };
  const first = createStepFixtures(options);
  expect(first).toEqual(createStepFixtures(options));
  expect(first).toHaveLength(12);
  expect(first.filter((step) => step.optional).map((step) => step.id)).toEqual([
    'step-4',
    'step-8',
  ]);
  expect(first[5]!.error).toBeTruthy();
  expect(
    createStepFixtures({ count: 1, labelLength: 'very long' })[0]!.label!
      .length,
  ).toBeGreaterThan(40);
  expect(createStepFixtures({ count: 3, seed: 1 })).not.toEqual(
    createStepFixtures({ count: 3, seed: 2 }),
  );
});

it('A14-F07 the harness waits for async validation and reads the error text', async () => {
  const stepper = await mount();
  stepper.validators = {
    'step-1': () =>
      new Promise((resolve) =>
        setTimeout(() => resolve('Postal code invalid'), 40),
      ),
  };
  const harness = new WarStepperHarness(stepper);
  const moved = harness.next();
  await stepper.updateComplete;
  expect(harness.isValidating()).toBe(true);
  expect(await moved).toBe(false);
  expect(harness.isValidating()).toBe(false);
  expect(harness.getStep('step-1').hasError()).toBe(true);
  expect(harness.getStep('step-1').getErrorText()).toBe('Postal code invalid');
  await expect(harness.waitForStep('step-3', 30)).rejects.toThrow(
    'was not reached',
  );
});

it('A14-F08 locators match the rendered parts', async () => {
  const stepper = await mount();
  stepper.actions = true;
  await stepper.updateComplete;
  const find = (selector: string) =>
    stepper.shadowRoot!.querySelector(selector);
  const locators = warStepperLocators();
  expect(find(locators.step('step-2'))).not.toBeNull();
  expect(find(locators.activeStep())?.getAttribute('data-header')).toBe(
    'step-1',
  );
  expect(find(locators.nextButton())).not.toBeNull();
  expect(
    warStepperLocators({ strategy: 'testid', testIdPrefix: 'co' }).nextButton(),
  ).toBe('[data-testid="co-next"]');
});

it('A14-F10 warning level routes, silences or throws dev warnings', async () => {
  const duplicate = [
    { id: 'a', label: 'A' },
    { id: 'a', label: 'B' },
  ];
  const build = async (
    level: 'warn' | 'error' | 'silent',
    suppress?: string[],
  ) => {
    const stepper = document.createElement('war-stepper');
    stepper.debug = true;
    stepper.warningLevel = level;
    stepper.suppress = suppress;
    stepper.steps = duplicate;
    document.body.append(stepper);
    await stepper.updateComplete;
    return stepper;
  };
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const error = vi.spyOn(console, 'error').mockImplementation(() => {});
  await build('warn');
  expect(warn).toHaveBeenCalled();
  warn.mockClear();
  await build('error');
  expect(error).toHaveBeenCalled();
  await build('silent');
  expect(warn).not.toHaveBeenCalled();
  warn.mockRestore();
  error.mockRestore();
});
