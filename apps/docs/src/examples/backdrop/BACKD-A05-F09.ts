import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

type Described = HTMLElement & {
  describe(): string;
  describeChanges(): string;
};

export default backdropExample(
  {
    featureId: 'BACKD-A05-F09',
    title: 'High contrast and forced colours',
    description:
      'In forced-colours mode buttons, the tour card and hints use system colours with borders, and the current step is underlined.',
    expectedBehavior:
      'Enable forced colours: the controls keep visible borders.',
    controls: [check('tour', 'Show a tour card', true)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['message', 'Working'],
        ['cancel-after', '1'],
      ]);
      const layer = demo.backdrop as unknown as Described;
      void layer;
      if (v.tour) demo.backdrop.setAttribute('close-button', 'top-end');
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['loading', true],
    ]),
);
