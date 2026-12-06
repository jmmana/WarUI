import type { WarSlider } from '@warlockcode/warui';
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
    featureId: 'SLID-A06-F09',
    title: 'Rating and satisfaction sliders',
    description:
      'Collects satisfaction ratings with emoji/text stops and optional neutralStart so the rating remains empty until the user interacts.',
    expectedBehavior:
      'With neutralStart enabled, the rating starts empty until a stop or slider value is chosen, then submits as a numeric rating.',
    controls: [check('neutralStart', 'Neutral start (empty until touched)', true)],
    render(target, { neutralStart }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Experience rating'],
        ['rating', true],
      ]) as WarSlider;
      el.neutralStart = Boolean(neutralStart);

      const out = readout(
        doc,
        `Rating: ${el.getRatingValue() ?? 'not rated'}`,
      );
      const refresh = () => {
        const val = el.getRatingValue();
        out.textContent =
          val === null
            ? 'Rating: not rated (form value: empty)'
            : `Rating: ${val} / 5 (form value: ${el.getFormValue()})`;
      };

      el.addEventListener('war-slider-input', refresh);
      el.addEventListener('war-slider-change', refresh);

      const submitBtn = actionButton(doc, 'Submit rating', () => {
        const val = el.getRatingValue();
        out.textContent =
          val === null
            ? 'Please choose a rating before submitting.'
            : `Submitted rating: ${val}`;
      });

      target.append(stack(doc, el, row(doc, submitBtn), out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Experience rating'],
      ['rating', true],
      ['neutral-start', true],
    ]),
);
