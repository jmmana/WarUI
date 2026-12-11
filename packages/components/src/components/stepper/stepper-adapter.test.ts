import { afterEach, expect, it, vi } from 'vitest';
import './war-stepper.js';
import { warStepperAdapterBridge, type WarStepperAdapterProps } from './stepper-adapter.js';
import type { WarStepper } from './war-stepper.js';

afterEach(() => document.body.replaceChildren());

it('STEP-A13-F05 forwards typed changes and applies binding updates without feedback', async () => {
  const element = document.createElement('war-stepper') as unknown as WarStepper;
  const callback = vi.fn();
  const props: WarStepperAdapterProps = {
    activeStep: 0, steps: [{ id: 'one' }, { id: 'two' }],
    onActiveStepChange: (index) => { props.activeStep = index; bridge.update(); },
    onStepChange: callback,
  };
  const bridge = warStepperAdapterBridge(element, () => props);
  bridge.update();
  document.body.append(element);
  await element.updateComplete;
  await element.next();
  await element.updateComplete;
  expect(props.activeStep).toBe(1);
  expect(element.activeStep).toBe(1);
  expect(callback).toHaveBeenCalledTimes(1);
  props.activeStep = 0;
  bridge.update();
  expect(element.activeStep).toBe(0);
  expect(callback).toHaveBeenCalledTimes(1);
  bridge.dispose();
});

it('STEP-A13-F06 reads live getters, supports uncontrolled mode and disposes pending callbacks', async () => {
  const element = document.createElement('war-stepper') as unknown as WarStepper;
  let active: number | undefined = 0;
  const change = vi.fn();
  const bridge = warStepperAdapterBridge(element, () => ({ get activeStep() { return active; }, onActiveStepChange: change }));
  bridge.update();
  active = 1;
  bridge.update();
  expect(element.activeStep).toBe(1);
  active = undefined;
  bridge.update();
  expect(element.controlled).toBe(false);
  bridge.dispose();
  element.dispatchEvent(new CustomEvent('war-step-change', { detail: { to: 2 } }));
  expect(change).not.toHaveBeenCalled();
});
