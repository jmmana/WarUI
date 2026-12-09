import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A07-F10',
    title: 'Locale-aware sorting and labels',
    description:
      'sortBackdropLabels() orders text by locale rules (accents, numeric runs) and abbreviateBackdropLabel() shortens without splitting letters.',
    expectedBehavior: 'The list is ordered by the chosen locale.',
    controls: [choice('locale', 'Locale', 'de', ['en', 'de', 'sv'])],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      void doc;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
      ]);
      void import('@warlockcode/warui').then((m) => {
        const kit = m as unknown as {
          sortBackdropLabels(
            items: string[],
            label: (x: string) => string,
            locale: string,
          ): string[];
        };
        const out = doc.createElement('output');
        out.style.display = 'block';
        out.textContent = kit
          .sortBackdropLabels(
            ['Zebra', 'apple', '\u00C4pfel', 'banana', 'item 10', 'item 2'],
            (x) => x,
            String(v.locale),
          )
          .join(', ');
        demo.stage.append(out);
      });
    },
  },
  (frame) => backdropSource(frame, '', [['open', true]]),
);
