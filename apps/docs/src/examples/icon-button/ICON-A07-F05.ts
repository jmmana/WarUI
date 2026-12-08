import {
  check,
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  number,
  readout,
  row,
} from '../../lib/icon-button-example.js';
import { truncateIconButtonMiddle } from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A07-F05',
    title: 'Bidirectional text',
    description:
      'bidi="isolate" keeps mixed-direction labels in a stable order; isolateBidi() and truncateIconButtonMiddle() never alter the text.',
    expectedBehavior: 'Text keeps a stable order.',
    controls: [
      choice('sample', 'Sample', 'mixed', ['mixed', 'arabic', 'long']),
    ],
    render(target, v) {
      void check;
      void choice;
      void number;
      void readout;
      const doc = target.ownerDocument;
      const samples: Record<string, string> = {
        mixed: 'Order 123 \u05e9\u05dc\u05d5\u05dd (4)',
        arabic: '\u0645\u0631\u062d\u0628\u0627 World',
        long: 'report-final-version-2026-12-07.pdf',
      };
      const text = truncateIconButtonMiddle(
        samples[String(v.sample)] ?? '',
        22,
      );
      const btn = iconButton(doc, text, [
        ['icon', 'file'],
        ['show-label', true],
        ['bidi', 'isolate'],
      ]);
      target.append(row(doc, btn));
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Order 123'],
      ['icon', 'file'],
      ['show-label', true],
      ['bidi', 'isolate'],
    ]),
);
