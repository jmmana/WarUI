import {
  backdropDemo,
  backdropExample,
  backdropSource,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A06-F07',
    title: 'Brand theming kit',
    description:
      'createBackdropTheme(brand) turns a colour, radius and font into tokens and audits the text contrast (4.5:1).',
    expectedBehavior:
      'Pick a colour: the pasteable CSS and the contrast verdict update.',
    controls: [
      {
        name: 'color',
        label: 'Brand colour',
        type: 'text',
        default: '#1b2a41',
      },
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['message', 'Saving'],
        ['progress', '45'],
      ]);
      void doc;
      void import('@warlockcode/warui').then((m) => {
        const kit = m as unknown as {
          createBackdropTheme(b: { color: string; radius: string }): {
            css: string;
            failing: string[];
            contrast: { ratio?: number }[];
          };
        };
        const theme = kit.createBackdropTheme({
          color: String(v.color),
          radius: '1rem',
        });
        const out = doc.createElement('pre');
        out.textContent = `${theme.css}\n/* contrast ${theme.contrast[0]?.ratio?.toFixed(1) ?? 'unknown'}:1, ${theme.failing.length ? 'FAILS' : 'passes'} AA */`;
        target.append(out);
      });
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
