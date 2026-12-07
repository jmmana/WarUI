import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A02-F09',
    title: 'Click-through zones',
    description:
      'pass-zones is a selector list; a click on a matching page element beneath the dim is forwarded to it and war-pass-through fires.',
    expectedBehavior:
      'Click the highlighted zone; the page button receives it.',
    controls: [choice('pass-zones', 'Zones', '#zone', ['#zone', ''])],
    render(target, v) {
      const demo = backdropDemo(target, [
        ['open', true],
        ['pass-zones', String(v['pass-zones'])],
      ]);
      demo.button.id = 'zone';
      demo.button.style.zIndex = '0';
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['pass-zones', '#zone'],
    ]),
);
