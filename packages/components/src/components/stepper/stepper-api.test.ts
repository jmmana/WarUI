import { expect, it } from 'vitest';
import { warStepperFilterApi, warStepperMissingApiDescriptions } from './stepper-api.js';
import snapshot from '../../../../../apps/docs/src/lib/stepper-api.generated.json';
import { WarStepper } from './war-stepper.js';

it('STEP-A14-F17 generated constructor defaults match the runtime instance', () => {
  const stepper = new WarStepper();
  for (const name of ['linear', 'orientation', 'activeStep', 'actions'] as const) {
    const row = snapshot.entries.find((entry) => entry.name === `WarStepper.${name}`);
    expect(row).toBeDefined();
    expect(row?.default).toBe(typeof stepper[name] === 'string' ? `'${stepper[name]}'` : String(stepper[name]));
  }
});
it('STEP-A14-F17 filtering respects categories, deprecations and missing docs', () => {
  const entries = [
    { name: 'linear', category: 'property', type: 'boolean', description: 'Require completion.' },
    { name: 'old', category: 'property', type: 'boolean', description: '', deprecated: 'Use linear.' },
  ];
  expect(warStepperFilterApi(entries, 'completion', 'property')).toEqual([entries[0]]);
  expect(warStepperFilterApi(entries, '', 'method', true)).toEqual([]);
  expect(warStepperFilterApi(entries, '', 'all', true)).toHaveLength(2);
  expect(warStepperMissingApiDescriptions(entries)).toEqual(['old']);
});
