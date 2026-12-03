import {
  anchor,
  badge,
  badgeExample,
  badgeSource,
  check,
  row,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A02-F11',
    title: 'Overflow clipping rules',
    description:
      'A badge overhangs its host, so an ancestor with overflow other than visible would cut it off. By default the badge detects this and moves inside the host (data-contained). The clip attribute opts in to the deliberate clipping instead.',
    expectedBehavior:
      'With clip off the badge stays fully visible inside the overflow-hidden host; with clip on it overhangs and is cut by the host.',
    controls: [check('clip', 'Clip', false)],
    render(target, { clip }) {
      const doc = target.ownerDocument;
      const host = anchor(
        doc,
        'square',
        badge(doc, '', [
          ['text', '6'],
          ['variant', 'warning'],
          ['shape', 'circle'],
          ['label', '6 warnings'],
          ['placement', 'top-end'],
          ...(clip ? ([['clip', true]] as [string, true][]) : []),
        ]),
      );
      host.style.overflow = 'hidden';
      target.append(row(doc, host));
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', '6'],
      ['variant', 'warning'],
      ['shape', 'circle'],
      ['label', '6 warnings'],
      ['placement', 'top-end'],
      ['clip', true],
    ]),
);
