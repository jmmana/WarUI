import {
  choice,
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A02-F09',
    title: 'Segmented and card layouts',
    description:
      'layout="cards" shows every unit as its own card with a label.',
    expectedBehavior: 'Each unit sits in a bordered card.',
    controls: [choice('layout', 'Layout', 'cards', ['cards', 'inline'])],
    render(target, v) {
      target.append(
        countdown(target.ownerDocument, '', [
          ['duration', '3d'],
          ['units', 'd,h,m,s'],
          ['layout', String(v.layout)],
          ['autostart', true],
        ]),
      );
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '3d'],
      ['layout', 'cards'],
    ]),
);
