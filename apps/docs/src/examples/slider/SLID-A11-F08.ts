import type { WarSlider } from '@warlockcode/warui';
import {
  choice,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A11-F08',
    title: 'Empty, loading and invalid data states',
    description:
      'Provides designed, accessible states for empty, loading, partial, and invalid values with customizable content and clear next-step guidance.',
    expectedBehavior:
      'Switching states displays each designed state without throwing on missing or invalid values.',
    controls: [
      choice('state', 'Data state', 'empty', [
        'empty',
        'loading',
        'partial',
        'invalid',
        'valid',
      ]),
    ],
    render(target, { state }) {
      const doc = target.ownerDocument;
      const mode = String(state);
      const el = slider(doc, '', [
        ['label', 'Sensor threshold'],
        ['min', '0'],
        ['max', '100'],
        ['empty-message', 'No sensor threshold configured yet'],
        ['loading-label', 'Fetching sensor calibration…'],
        ['show-value', true],
      ]) as WarSlider;

      if (mode === 'empty') {
        el.value = '';
      } else if (mode === 'loading') {
        el.value = 50;
        el.loading = true;
      } else if (mode === 'partial') {
        el.value = 50;
        el.histogram = [15, Number.NaN, 45, Number.POSITIVE_INFINITY, 30] as number[];
      } else if (mode === 'invalid') {
        el.value = 'invalid-input';
      } else {
        el.value = 65;
      }

      const out = readout(doc, `state="${mode}"`);
      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Sensor threshold'],
      ['min', '0'],
      ['max', '100'],
      ['empty-message', 'No sensor threshold configured yet'],
      ...(frame.state === 'loading' ? [['loading', true] as const] : []),
      ...(frame.state === 'invalid' ? [['invalid', true] as const] : []),
      ['show-value', true],
    ]),
);
