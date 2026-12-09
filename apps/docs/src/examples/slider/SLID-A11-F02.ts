import type { WarSlider } from '@warlockcode/warui';
import {
  check,
  choice,
  preformatted,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A11-F02',
    title: 'Large data sets',
    description:
      'Handles large datasets by aggregating, sampling, or windowing within maxPoints while preserving interaction and exposing an accessible summary of hidden points.',
    expectedBehavior:
      'Large histograms stay smooth and report how many points were summarized and by which method.',
    controls: [
      choice('size', 'Dataset size', '10000', ['100', '10000', '100000']),
      choice('method', 'Sampling method', 'aggregate', [
        'auto',
        'aggregate',
        'uniform',
        'min-max',
      ]),
      check('windowing', 'Window around value', false),
    ],
    render(target, { size, method, windowing }) {
      const doc = target.ownerDocument;
      const count = Number(size) || 10000;
      const el = slider(doc, '', [
        ['label', 'Large distribution'],
        ['min', '0'],
        ['max', '100'],
        ['value', '50'],
        ['max-points', '60'],
        ['sampling', String(method)],
        ['windowing', Boolean(windowing)],
        ['show-value', true],
      ]) as WarSlider;
      el.histogram = Array.from({ length: count }, (_, i) =>
        Math.round(50 + 40 * Math.sin(i / 25)),
      );

      const out = readout(doc);
      const summaryPre = preformatted(doc);
      const syncSummary = () => {
        const s = el.getDataSummary();
        out.textContent = `rendered=${s.renderedPoints} of ${s.totalPoints} (${s.hiddenPoints} hidden, method=${s.method})`;
        summaryPre.textContent = JSON.stringify(s, null, 2);
      };
      el.addEventListener('war-slider-input', () => {
        void el.updateComplete.then(syncSummary);
      });
      void el.updateComplete.then(syncSummary);

      target.append(stack(doc, el, out, summaryPre));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Large distribution'],
      ['min', '0'],
      ['max', '100'],
      ['value', '50'],
      ['max-points', '60'],
      ['sampling', String(frame.method)],
      ['windowing', Boolean(frame.windowing)],
      ['show-value', true],
    ]),
);
