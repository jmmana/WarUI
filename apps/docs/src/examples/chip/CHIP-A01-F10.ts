import {
  chip,
  chipExample,
  chipSource,
  choice,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A01-F10',
    title: 'Status chip',
    description:
      'A status chip combines colour with a glyph and text, so meaning never relies on colour alone.',
    expectedBehavior:
      'Choosing a status changes colour, glyph and text; an unknown status shows a plain chip.',
    controls: [
      choice('status', 'Status', 'active', [
        'active',
        'success',
        'pending',
        'warning',
        'failed',
        'error',
        'info',
        'inactive',
        'unknown',
      ]),
    ],
    render(target, { status }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          chip(doc, '', [
            ['status', String(status)],
            ['label', String(status)],
          ]),
        ),
      );
    },
  },
  (frame) => chipSource(frame, '', [['status', 'active']]),
);
