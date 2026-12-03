import {
  badge,
  badgeExample,
  badgeSource,
  check,
  host,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A01-F08',
    title: 'Auto-hide when empty',
    description:
      'An empty badge hides itself but keeps its space, so the layout does not jump when a value arrives.',
    expectedBehavior:
      'With hide-when-empty on, the empty badge is invisible and removed from the accessibility tree; off, an empty placeholder stays visible.',
    controls: [check('hideWhenEmpty', 'Hide when empty', true)],
    render(target, { hideWhenEmpty }) {
      const doc = target.ownerDocument;
      target.append(
        host(
          doc,
          badge(doc, '', [
            ['hide-when-empty', hideWhenEmpty ? 'true' : 'false'],
          ]),
        ),
      );
    },
  },
  (frame) => badgeSource(frame, '', [['hide-when-empty', 'true']]),
);
