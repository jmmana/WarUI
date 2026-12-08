import type { WarSlider } from '@warlockcode/warui';
import {
  actionButton,
  logEvents,
  row,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A05-F11',
    title: 'Events and imperative API',
    description:
      'Emits typed, ordered lifecycle events (focus, input, change, invalid, blur) and exposes safe imperative methods.',
    expectedBehavior:
      'Interacting or calling imperative methods logs events in documented order without stealing focus.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Controlled level'],
        ['min', '0'],
        ['max', '100'],
        ['default-value', '50'],
        ['show-value', true],
      ]) as WarSlider;

      const stepUpBtn = actionButton(doc, 'stepUp(10)', () => {
        el.stepUp(10);
      });
      const stepDownBtn = actionButton(doc, 'stepDown(10)', () => {
        el.stepDown(10);
      });
      const resetBtn = actionButton(doc, 'reset()', () => {
        el.reset();
      });

      const container = stack(
        doc,
        el,
        row(doc, stepDownBtn, stepUpBtn, resetBtn),
      );
      logEvents(container, el, [
        'war-slider-focus',
        'war-slider-input',
        'war-slider-change',
        'war-slider-invalid',
        'war-slider-blur',
      ]);
      target.append(container);
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Controlled level'],
      ['min', '0'],
      ['max', '100'],
      ['default-value', '50'],
      ['show-value', true],
    ]),
);
