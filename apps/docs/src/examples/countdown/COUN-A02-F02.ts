import {
  choice,
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A02-F02',
    title: 'Unit labels and separators',
    description:
      'labels adds translated unit names (label-style short, long or narrow) and separator sets the glyph between units.',
    expectedBehavior:
      'Labels appear next to each number and the separator changes.',
    controls: [choice('separator', 'Separator', ':', [':', '|', '-', ' '])],
    render(target, v) {
      target.append(
        countdown(target.ownerDocument, '', [
          ['duration', '90m'],
          ['units', 'h,m,s'],
          ['labels', true],
          ['label-style', 'long'],
          ['separator', String(v.separator)],
          ['autostart', true],
        ]),
      );
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '90m'],
      ['units', 'h,m,s'],
      ['labels', true],
      ['separator', ':'],
    ]),
);
