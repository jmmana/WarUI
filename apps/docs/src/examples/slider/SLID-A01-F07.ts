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
    featureId: 'SLID-A01-F07',
    title: 'Programmatic control',
    description:
      'Sets, nudges, and focuses the slider from code using typed methods that mark events as programmatic.',
    expectedBehavior:
      'Clicking the buttons updates or focuses the slider and logs programmatic: true on emitted events.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Saved level'],
        ['value', '30'],
        ['step', '5'],
        ['show-value', true],
      ]) as HTMLElement & {
        setValue(v: number): boolean;
        stepUp(n?: number): boolean;
        stepDown(n?: number): boolean;
        focus(): void;
      };
      const controls = row(
        doc,
        actionButton(doc, 'setValue(75)', () => el.setValue(75)),
        actionButton(doc, 'stepUp()', () => el.stepUp()),
        actionButton(doc, 'stepDown()', () => el.stepDown()),
        actionButton(doc, 'focus()', () => el.focus()),
      );
      const box = stack(doc, el, controls);
      logEvents(box, el, ['war-slider-change']);
      target.append(box);
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Saved level'],
      ['value', '30'],
      ['step', '5'],
      ['show-value', true],
    ]),
);
