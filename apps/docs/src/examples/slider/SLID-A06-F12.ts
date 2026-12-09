import type { WarSlider } from '@warlockcode/warui';
import { WarSliderTesting } from '@warlockcode/warui';
import {
  actionButton,
  check,
  readout,
  row,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A06-F12',
    title: 'Testing and debugging helpers',
    description:
      'Provides test helpers to simulate dragging, key presses, and track clicks, plus getState() and an optional live debug diagnostics panel.',
    expectedBehavior:
      'Running the test helper buttons drives the slider programmatically and updates both getState() and the optional debug panel.',
    controls: [check('debug', 'Show debug panel', true)],
    render(target, { debug }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Debuggable slider'],
        ['min', '0'],
        ['max', '100'],
        ['value', '25'],
        ['show-value', true],
      ]) as WarSlider;
      el.debug = Boolean(debug);

      const out = readout(doc, `getState().rawValue = 25`);
      const refresh = () => {
        const s = el.getState();
        out.textContent = `value=${s.rawValue}, dirty=${s.dirty}, touched=${s.touched}, pending=${s.pending}`;
      };

      el.addEventListener('war-slider-input', refresh);
      el.addEventListener('war-slider-change', refresh);

      const dragBtn = actionButton(doc, 'Drag to 80', async () => {
        await WarSliderTesting.dragTo(el, 80);
        WarSliderTesting.assertState(el, { rawValue: 80 });
        refresh();
      });
      const keyBtn = actionButton(doc, 'Press ArrowLeft x5', async () => {
        await WarSliderTesting.pressKey(el, 'ArrowLeft', { repeat: 5 });
        refresh();
      });
      const clickBtn = actionButton(doc, 'Click track 50%', async () => {
        await WarSliderTesting.clickTrack(el, 0.5);
        refresh();
      });

      target.append(
        stack(doc, el, row(doc, dragBtn, keyBtn, clickBtn), out),
      );
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Debuggable slider'],
      ['min', '0'],
      ['max', '100'],
      ['value', '25'],
      ['debug', true],
      ['show-value', true],
    ]),
);
