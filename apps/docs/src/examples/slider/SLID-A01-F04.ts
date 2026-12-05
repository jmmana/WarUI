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
    featureId: 'SLID-A01-F04',
    title: 'Default value and reset',
    description:
      'Starts at default-value when empty and restores it on reset() with a single change event.',
    expectedBehavior:
      'Move the slider and click Reset to restore the default value and clear dirty state.',
    controls: [
      {
        name: 'defaultValue',
        label: 'Default value',
        type: 'number',
        default: 40,
      },
    ],
    render(target, { defaultValue }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Standard level'],
        ['default-value', String(defaultValue)],
        ['show-value', true],
      ]) as HTMLElement & { reset(): boolean };
      const resetBtn = actionButton(doc, 'Reset', () => el.reset());
      const box = stack(doc, el, row(doc, resetBtn));
      logEvents(box, el, ['war-slider-change']);
      target.append(box);
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Standard level'],
      ['default-value', '40'],
      ['show-value', true],
    ]),
);
