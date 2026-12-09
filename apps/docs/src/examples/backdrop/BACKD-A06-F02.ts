import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A06-F02',
    title: 'Light, dark and auto themes',
    description:
      'theme="light" or "dark" scopes the layer to that theme and "auto" follows the page.',
    expectedBehavior: 'Choosing a theme re-colours the layer without a reload.',
    controls: [choice('theme', 'Theme', 'dark', ['auto', 'light', 'dark'])],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['message', 'Saving'],
        ['progress', '45'],
        ['theme', String(v.theme)],
      ]);
      void doc;
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['loading', true],
      ['message', 'Saving'],
      ['progress', '45'],
      ['theme', 'dark'],
    ]),
);
