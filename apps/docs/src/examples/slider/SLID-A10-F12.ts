import { warSliderTestUtils, type WarSlider } from '@warlockcode/warui';
import {
  actionButton,
  choice,
  preformatted,
  readout,
  row,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A10-F12',
    title: 'Testing utilities per framework',
    description:
      'Provides accessible, framework-agnostic testing helpers (setData, interact, readState) that drive the slider without relying on internal DOM selectors.',
    expectedBehavior:
      'Running a test helper performs the action via accessible queries and logs the result.',
    controls: [
      choice('helper', 'Helper action', 'interact-key', [
        'setData',
        'interact-drag',
        'interact-key',
        'readState',
        'reset',
      ]),
    ],
    render(target, { helper }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Test target'],
        ['min', '0'],
        ['max', '100'],
        ['default-value', '25'],
        ['value', '25'],
        ['step', '5'],
        ['show-value', true],
      ]) as WarSlider;

      const out = readout(doc);
      const log = preformatted(doc);
      const runHelper = async () => {
        const action = String(helper);
        if (action === 'setData') {
          await warSliderTestUtils.setData(el, { value: 60 });
        } else if (action === 'interact-drag') {
          await warSliderTestUtils.interact(el, { type: 'drag', value: 75 });
        } else if (action === 'interact-key') {
          await warSliderTestUtils.interact(el, {
            type: 'key',
            key: 'ArrowRight',
            repeat: 2,
          });
        } else if (action === 'reset') {
          await warSliderTestUtils.interact(el, { type: 'reset' });
        }
        const snap = warSliderTestUtils.readState(el);
        out.textContent = `helper="${action}" · value=${snap.rawValue} · aria-valuenow=${snap.ariaValueNow}`;
        log.textContent = JSON.stringify(
          {
            role: snap.role,
            ariaValueNow: snap.ariaValueNow,
            ariaLabel: snap.ariaLabel,
            rawValue: snap.rawValue,
            dirty: snap.dirty,
          },
          null,
          2,
        );
      };

      const runBtn = actionButton(doc, 'Run test helper', () => {
        void runHelper();
      });
      void el.updateComplete.then(() => runHelper());

      target.append(stack(doc, el, row(doc, runBtn), out, log));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Test target'],
      ['min', '0'],
      ['max', '100'],
      ['default-value', '25'],
      ['value', '25'],
      ['step', '5'],
      ['show-value', true],
    ]),
);
