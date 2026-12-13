import { afterEach, expect, it } from 'vitest';
import './war-stepper.js';
import { WarStepperHarness } from './stepper-testing.js';
import {
  warStepperApproveBaseline, warStepperMigrate, warStepperPixelDiff, warStepperRenderSlotTemplate,
  warStepperRunInteraction, warStepperStories, warStepperArgTypes,
} from './stepper-extras.js';

afterEach(() => document.body.replaceChildren());

it('STEP-A07-F21 isolates template errors and warns only when dev warnings are on', () => {
  const ok = warStepperRenderSlotTemplate('label', 'Step {{index}} {{bogus}}', { index: 2 }, 'x', { devWarnings: true });
  expect(ok.output).toBe('Step 2 ');
  expect(ok.warnings).toHaveLength(1);
  expect(warStepperRenderSlotTemplate('label', '{{bogus}}', {}, 'x').warnings).toEqual([]);
  const bad = warStepperRenderSlotTemplate('indicator', () => { throw new Error('boom'); }, {}, 'default');
  expect(bad).toMatchObject({ fallback: true, output: 'default', error: 'boom' });
});

it('STEP-A14-F14 applies the threshold and requires approval', () => {
  const a = new Uint8ClampedArray(400);
  const b = new Uint8ClampedArray(400);
  expect(warStepperPixelDiff(a, b).failing).toBe(false);
  b[0] = 9;
  expect(warStepperPixelDiff(a, b)).toMatchObject({ changed: 1, percent: 1, failing: false });
  b[4] = 9; 
  expect(warStepperPixelDiff(a, b).failing).toBe(true);
  expect(() => warStepperApproveBaseline({}, 'default', b, false)).toThrow(/approval/);
  expect(warStepperApproveBaseline({}, 'default', b, true).default).toBe(b);
});

it('STEP-A14-F18 stories only use declared arg types', () => {
  for (const story of warStepperStories) for (const key of Object.keys(story.args)) expect(key in warStepperArgTypes).toBe(true);
});

it('STEP-A14-F19 logs each scripted step and stops at the failing assertion', async () => {
  const s = document.createElement('war-stepper');
  s.steps = [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }];
  document.body.append(s);
  await s.updateComplete;
  const h = new WarStepperHarness(s);
  const log = await warStepperRunInteraction(h, [
    { name: 'next', run: (x) => x.next(), expectActive: 1 },
    { name: 'wrong', run: (x) => x.back(), expectActive: 1 },
    { name: 'never', run: (x) => x.next() },
  ]);
  expect(log.map((e) => e.ok)).toEqual([true, false]);
  expect(log[1]!.index).toBe(1);
});

it('STEP-A14-F20 migrates aliases with coded warnings and flags manual items', () => {
  const r = warStepperMigrate({ activeIndex: 1, strict: true, vertical: true, nope: 1 });
  expect(r.config).toEqual({ activeStep: 1, linear: true });
  expect(r.warnings).toHaveLength(3);
  expect(r.manual).toEqual(['vertical']);
  expect(r.unknown).toEqual(['nope']);
  expect(warStepperMigrate({ activeIndex: 1 }, false).unknown).toEqual(['activeIndex']);
});
