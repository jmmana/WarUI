import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A06-F11',
    title: 'Scoped theming and inheritance',
    description:
      'applyBackdropThemeScope() themes any container with only the changed tokens, and a portalled layer keeps the theme of the place it came from.',
    expectedBehavior: 'The portalled layer still matches its dark card.',
    controls: [check('portal', 'Portal to body', true)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['message', 'Saving'],
        ['progress', '45'],
        ...(v.portal ? ([['portal', true]] as const) : []),
      ]);
      void doc;
      demo.stage.setAttribute('data-war-theme', 'dark');
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['loading', true],
      ['message', 'Saving'],
      ['progress', '45'],
      ['portal', true],
    ]),
);
