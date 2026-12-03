import {
  chip,
  chipExample,
  chipSource,
  logEvents,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A02-F03',
    title: 'Remove undo',
    description:
      'With undo set to a number of milliseconds a removed chip turns into a "removed / Undo" notice for that long, announced politely to screen readers. Undo, or Ctrl/Cmd+Z, restores it (war-undo); otherwise it leaves the DOM when the time expires. Repeated removals while pending are ignored.',
    expectedBehavior:
      'Remove Ada, then press Undo within the time to bring it back; wait and it disappears for good.',
    controls: [
      {
        name: 'undo-window',
        label: 'Undo time (ms)',
        type: 'number',
        default: 4000,
        min: 0,
        max: 20000,
      },
    ],
    render(target, { 'undo-window': undo }) {
      const doc = target.ownerDocument;
      const box = row(
        doc,
        ...['Ada', 'Grace', 'Linus'].map((label) =>
          chip(doc, '', [
            ['label', label],
            ['removable', true],
            ['undo-window', String(undo)],
          ]),
        ),
      );
      target.append(box);
      logEvents(target, box, ['war-remove', 'war-undo', 'war-removed']);
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Ada'],
      ['removable', true],
      ['undo-window', '4000'],
    ]),
);
