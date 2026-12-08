import type { WarSlider } from '@warlockcode/warui';
import {
  actionButton,
  check,
  choice,
  readout,
  row,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A11-F03',
    title: 'Incremental updates and animation',
    description:
      'Applies data changes incrementally via applyIncrementalUpdate(), reuses existing DOM elements, honors animate and reduced-motion, and supports pause()/resume().',
    expectedBehavior:
      'Only changed values update, animation can be toggled off, and pausing queues updates until resumed.',
    controls: [
      choice('rate', 'Feed rate', '500', ['250', '500', '1000']),
      check('animate', 'Animate updates', true),
    ],
    render(target, { rate, animate }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Live telemetry'],
        ['min', '0'],
        ['max', '100'],
        ['value', '35'],
        ['show-value', true],
      ]) as WarSlider;
      el.animateChanges = Boolean(animate);

      const out = readout(doc, `rate=${rate}ms · animate=${Boolean(animate)}`);
      let tick = 35;
      const stepBtn = actionButton(doc, 'Push incremental update', () => {
        tick = (tick + 13) % 100;
        const applied = el.applyIncrementalUpdate({ value: tick });
        out.textContent = `applied=${applied} · value=${el.getRawValue()} · paused=${el.paused}`;
      });
      const pauseBtn = actionButton(doc, 'Toggle pause', () => {
        if (el.paused) {
          el.resume();
        } else {
          el.pause();
        }
        out.textContent = `paused=${el.paused} · value=${el.getRawValue()}`;
      });

      target.append(stack(doc, el, row(doc, stepBtn, pauseBtn), out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Live telemetry'],
      ['min', '0'],
      ['max', '100'],
      ['value', '35'],
      ['animate', frame.animate ? true : 'false'],
      ['show-value', true],
    ]),
);
