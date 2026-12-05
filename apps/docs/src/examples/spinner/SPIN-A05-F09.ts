import {
  choice,
  liveSpinner,
  num,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A05-F09',
    title: '200% zoom and 320px narrow reflow safety',
    description:
      'Uses relative `rem` sizing, `1:1` aspect ratio constraints, and `overflow-wrap: anywhere` so `200%` text scaling inside a `320px` viewport wraps labels cleanly with zero horizontal overflow.',
    expectedBehavior:
      'Increasing zoom to `200%` wraps long captions cleanly inside the frame without clipping or horizontal scrollbars.',
    controls: [
      num('zoom', 'Font zoom (%)', 150, 100, 200),
      choice('width', 'Container width', '320px', ['320px', '480px']),
    ],
    render(target, { zoom, width }) {
      const doc = target.ownerDocument;
      const frame = doc.createElement('div');
      frame.style.inlineSize = String(width ?? '320px');
      frame.style.maxInlineSize = '100%';
      frame.style.boxSizing = 'border-box';
      frame.style.padding = 'var(--war-space-md)';
      frame.style.border = 'var(--war-border-width) solid var(--war-color-border-subtle)';
      frame.style.borderRadius = 'var(--war-radius-md)';
      frame.style.background = 'var(--war-color-surface)';
      frame.style.fontSize = `${Number(zoom ?? 150)}%`;

      const el = liveSpinner(doc, [
        ['label', 'Synchronizing workspace settings across devices...'],
        ['label-placement', 'end'],
      ]);
      const note = paragraph(doc, '');
      note.style.fontSize = 'var(--war-font-size-xs)';
      note.style.marginBlockStart = 'var(--war-space-xs)';
      void el.updateComplete.then(() => {
        note.textContent = `Horizontal overflow: ${frame.scrollWidth > frame.clientWidth ? 'yes' : 'no'}`;
      });
      frame.append(el, note);
      target.append(frame);
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['label', 'Synchronizing workspace settings...'],
      ['label-placement', 'end'],
    ]),
);
