import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A07-F11',
    title: 'Pseudo-locale and layout testing',
    description:
      'pseudo accents and lengthens every built-in string in brackets and marks keys that have no translation, to find clipping and hard-coded text.',
    expectedBehavior: 'Built-in labels become long accented text.',
    controls: [check('pseudo', 'Pseudo-locale', true)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      void doc;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['message', 'Saving'],
        ['progress', '45'],
        ['close-button', 'top-end'],
        ['timeout', '1500'],
        ...(v.pseudo ? ([['pseudo', true]] as const) : []),
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['loading', true],
      ['message', 'Saving'],
      ['progress', '45'],
      ['close-button', 'top-end'],
      ['pseudo', true],
    ]),
);
