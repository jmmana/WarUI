import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A06-F09',
    title: 'Typography and number styling',
    description:
      'Font family, size, weight and numeric style (tabular figures) have tokens, so progress values and steps never jump or overlap.',
    expectedBehavior:
      'The percentage keeps aligned digits with tabular figures.',
    controls: [
      choice('variant', 'Numbers', 'tabular-nums', ['tabular-nums', 'normal']),
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['message', 'Saving'],
        ['progress', '45'],
        ['steps', 'Upload,Process,Save'],
        ['step', '1'],
      ]);
      void doc;
      demo.stage.style.setProperty(
        '--war-backdrop-number-variant',
        String(v.variant),
      );
      demo.stage.style.setProperty('--war-backdrop-font-weight', '600');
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
