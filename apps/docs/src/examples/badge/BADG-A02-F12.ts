import {
  badge,
  badgeExample,
  badgeSource,
  choice,
  row,
} from '../../lib/badge-example.js';

const corners = ['top-start', 'top-end', 'bottom-start', 'bottom-end'];

export default badgeExample(
  {
    featureId: 'BADG-A02-F12',
    title: 'Pinned to viewport edge',
    description:
      'The fixed attribute pins the badge to a corner of the viewport for app-wide notices. Its distance is a token plus the safe-area insets, so notches and system bars never cover it; offset-x and offset-y add to that. Invalid values are ignored.',
    expectedBehavior:
      'Choosing a corner pins the badge to that corner of the window; scrolling does not move it.',
    controls: [choice('fixed', 'Corner', 'bottom-end', [...corners, 'invalid'])],
    render(target, { fixed }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          badge(doc, 'Offline', [
            ['text', 'Offline'],
            ['variant', 'warning'],
            ['live', true],
            ['fixed', String(fixed)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', 'Offline'],
      ['variant', 'warning'],
      ['live', true],
      ['fixed', 'bottom-end'],
    ]),
);
