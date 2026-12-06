import {
  check,
  logEvents,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A02-F08',
    title: 'Haptic and sound feedback',
    description:
      'Provides optional vibration and subtle audio cues on stops, marks, and limits where supported, with both off by default.',
    expectedBehavior:
      'Enable haptics or sound and move the thumb across marks or limits to trigger optional tactile or audio feedback.',
    controls: [
      check('haptics', 'Haptics (vibration)', false),
      check('sound', 'Sound cue', false),
    ],
    render(target, { haptics, sound }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Detent control'],
        ['min', '0'],
        ['max', '100'],
        ['step', '10'],
        ['value', '50'],
        ['haptics', Boolean(haptics)],
        ['sound', Boolean(sound)],
        ['show-value', true],
      ]) as HTMLElement & { marks: readonly number[] };
      el.marks = [0, 25, 50, 75, 100];
      const box = stack(doc, el);
      logEvents(box, el, ['war-slider-change']);
      target.append(box);
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Detent control'],
      ['step', '10'],
      ['value', '50'],
      ['haptics', true],
      ['show-value', true],
    ]),
);
