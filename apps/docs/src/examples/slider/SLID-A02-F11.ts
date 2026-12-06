import {
  check,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A02-F11',
    title: 'Interaction events and cancelation',
    description:
      'Emits input-start, input, input-end, and change events in documented order and lets handlers cancel invalid changes.',
    expectedBehavior:
      'Events fire in order with value and cause; enabling the safety guard cancels any commit above 75.',
    controls: [check('guard', 'Block values above 75', true)],
    render(target, { guard }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Power limit'],
        ['value', '40'],
        ['show-value', true],
      ]);
      const log = readout(doc, 'Order: idle');
      const trail: string[] = [];

      for (const name of [
        'war-slider-input-start',
        'war-slider-input',
        'war-slider-input-end',
        'war-slider-change',
      ]) {
        el.addEventListener(name, (event) => {
          const detail = (
            event as CustomEvent<{ rawValue: number; cause?: string }>
          ).detail;
          if (guard && name === 'war-slider-change' && detail.rawValue > 75) {
            event.preventDefault();
            trail.push(`${name}(canceled:${detail.rawValue})`);
          } else {
            trail.push(`${name}(${detail.cause ?? ''}:${detail.rawValue})`);
          }
          log.textContent = trail.slice(-5).join(' -> ');
        });
      }
      target.append(stack(doc, el, log));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Power limit'],
      ['value', '40'],
      ['show-value', true],
    ]),
);
