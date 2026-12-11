import { afterEach, expect, it } from 'vitest';
import './war-stepper.js';
import { warStepperApplyPlayground, warStepperCopySource, warStepperGenerateSource, warStepperPlaygroundConfig } from './stepper-playground.js';
import type { WarStepperPlaygroundConfig } from './stepper-playground.js';

afterEach(() => document.body.replaceChildren());

it('STEP-A14-F16 source and preview round-trip escaped labels and non-default options', async () => {
  const config: WarStepperPlaygroundConfig = { orientation: 'vertical', linear: true, steps: [{ id: 'a', label: '</script>&"\u2028', content: 'First' }, { id: 'b', label: 'Second', optional: true }] };
  const generated = warStepperGenerateSource(config);
  const serialized = generated.split('const config = ')[1]!.split(';\nObject.assign')[0]!;
  const sourceConfig = JSON.parse(serialized) as unknown as WarStepperPlaygroundConfig;
  const preview = document.createElement('war-stepper');
  const copy = document.createElement('war-stepper');
  warStepperApplyPlayground(preview, config);
  warStepperApplyPlayground(copy, sourceConfig);
  document.body.append(preview, copy);
  await Promise.all([preview.updateComplete, copy.updateComplete]);
  expect(copy.getState()).toEqual(preview.getState());
  expect(copy.steps).toEqual(preview.steps);
  expect(copy.orientation).toBe(preview.orientation);
  expect(copy.linear).toBe(preview.linear);
  expect(generated).not.toContain('</script>');
  expect(warStepperGenerateSource(config, 'html').match(/<\/script>/g)).toHaveLength(1);
});
it('STEP-A14-F16 omits default values and supports large readable configurations', () => {
  expect(warStepperPlaygroundConfig({ orientation: 'horizontal', linear: false, steps: [{ optional: false }] })).toEqual({ steps: [{}] });
  expect(warStepperGenerateSource({ steps: Array.from({ length: 100 }, (_, i) => ({ label: `Step ${i}` })) })).toContain('Step 99');
});
it('STEP-A14-F16 copy announces success and denied/unavailable fallback', async () => {
  const copied: string[] = [];
  expect(await warStepperCopySource('source', { writeText: (text) => { copied.push(text); return Promise.resolve(); } })).toBe('Source copied.');
  expect(copied).toEqual(['source']);
  expect(await warStepperCopySource('source')).toContain('copy manually');
  expect(await warStepperCopySource('source', { writeText: () => Promise.reject(new Error("Denied")) })).toContain('copy manually');
});
