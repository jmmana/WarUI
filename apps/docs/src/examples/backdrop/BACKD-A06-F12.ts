import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A06-F12',
    title: 'Token export and strict style policies',
    description:
      'exportBackdropTokens() prints all tokens as CSS or JSON, and installBackdropThemeSheet() adds them in a style element with a CSP nonce; the layer itself writes no style attributes by markup.',
    expectedBehavior: 'The textarea shows the exported tokens.',
    controls: [choice('format', 'Format', 'css', ['css', 'json'])],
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
          exportBackdropTokens(o: { format: string }): string;
        };
        const out = doc.createElement('textarea');
        out.readOnly = true;
        out.rows = 8;
        out.style.width = '100%';
        out.value = kit.exportBackdropTokens({ format: String(v.format) });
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
