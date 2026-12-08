import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A06-F01',
    title: 'Design tokens',
    description:
      'Every detail reads a --war-backdrop-* token (colour, spacing, radius, border, type, shadow) with a documented fallback; override it on the page, a theme or one element.',
    expectedBehavior: 'Moving a token on the stage restyles only that layer.',
    controls: [
      choice('radius', 'Card radius', '0.5rem', ['0', '0.5rem', '1.5rem']),
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['message', 'Saving'],
        ['progress', '45'],
        ['steps', 'Upload,Save'],
        ['close-button', 'top-end'],
      ]);
      void doc;
      demo.stage.style.setProperty('--war-backdrop-radius', String(v.radius));
      demo.stage.style.setProperty('--war-backdrop-gap', '1rem');
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['loading', true],
      ['message', 'Saving'],
      ['progress', '45'],
    ]),
);
