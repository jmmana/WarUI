import { expect, it } from 'vitest';
import { warStepperCompareAdapters, warStepperConformanceScenarios, warStepperNormaliseTrace, warStepperRecordTrace, warStepperTraceDifference } from './stepper-conformance.js';

it('STEP-A13-F21 normalises time metadata while preserving payload differences', () => {
  expect(warStepperNormaliseTrace({ to: 1, timestamp: 20, nested: { timeStamp: 10, value: 2 } })).toEqual({ to: 1, nested: { value: 2 } });
  expect(warStepperTraceDifference([{ detail: { to: 1 } }], [{ detail: { to: 2 } }])).toBe('$.0.detail.to');
  expect(warStepperTraceDifference([], [{}])).toBe('$.0');
});

it('STEP-A13-F21 records only contract events and detaches listeners', () => {
  const target = new EventTarget();
  const recorder = warStepperRecordTrace(target);
  target.dispatchEvent(new Event('framework-mount'));
  target.dispatchEvent(new CustomEvent('war-step-change', { detail: { to: 1 } }));
  recorder.dispose();
  target.dispatchEvent(new CustomEvent('war-step-change', { detail: { to: 2 } }));
  expect(recorder.trace).toEqual([{ type: 'war-step-change', detail: { to: 1 } }]);
});

it('STEP-A13-F21 compares asynchronous runner traces, without inventing missing adapters', async () => {
  for (const scenario of warStepperConformanceScenarios) {
    const result = await warStepperCompareAdapters(scenario, [
      { adapter: 'fixture reference', run: async () => [{ type: 'war-step-change', detail: { to: 1, timestamp: 1 } }] },
      { adapter: 'fixture delayed', run: async () => { await Promise.resolve(); return [{ type: 'war-step-change', detail: { timestamp: 5, to: 1 } }]; } },
      { adapter: 'fixture divergence', run: async () => [{ type: 'war-step-change', detail: { to: 2 } }] },
    ]);
    expect(result.map((entry) => entry.status)).toEqual(['reference', 'pass', 'fail']);
    expect(result[2]?.difference).toBe('$.0.detail.to');
  }
  expect(await warStepperCompareAdapters(warStepperConformanceScenarios[0]!, [])).toEqual([]);
});

it('STEP-A13-F21 executes all four reference scenarios on the real component', async () => {
  await import('./war-stepper.js');
  const { warStepperRunCoreScenario } = await import('./stepper-conformance.js');
  const element = document.createElement('war-stepper') as unknown as import('./war-stepper.js').WarStepper;
  document.body.append(element);
  try {
    for (const scenario of warStepperConformanceScenarios) {
      const trace = await warStepperRunCoreScenario(element, scenario);
      expect(trace.some((entry) => entry.type === 'war-step-change')).toBe(true);
      if (scenario.name === 'complete') expect(trace.some((entry) => entry.type === 'war-complete')).toBe(true);
      if (scenario.name === 'cancel') expect(trace.filter((entry) => entry.type === 'war-before-step-change')).toHaveLength(2);
    }
  } finally { element.remove(); }
});
