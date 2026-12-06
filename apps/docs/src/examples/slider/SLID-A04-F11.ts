import {
  check,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A04-F11',
    title: 'Print and static rendering',
    description:
      'Renders a static print-friendly presentation with readable values, no interactive tooltips, and an explicit text summary.',
    expectedBehavior:
      'Enabling print mode hides tooltips, locks interaction, and displays the static text summary.',
    controls: [check('print', 'Print / static mode', true)],
    render(target, { print }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Compliance score'],
        ['min', '0'],
        ['max', '100'],
        ['value', '84'],
        ['unit', '%'],
        ['tooltip', 'always'],
        ['show-value', true],
        ['print', Boolean(print)],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Compliance score'],
      ['min', '0'],
      ['max', '100'],
      ['value', '84'],
      ['unit', '%'],
      ['print', true],
      ['show-value', true],
    ]),
);
