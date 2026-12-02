import {
  badge,
  badgeExample,
  badgeSource,
  check,
  row,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A03-F10',
    title: 'Icon and text combination',
    description:
      'The icon and text attributes (or the icon slot and default slot) show a glyph and text together with a token gap. The icon is hidden from assistive technology, comes first in reading order and flips to the other side in RTL. Without an icon the gap collapses; long text is truncated with a tooltip.',
    expectedBehavior:
      'Turning the icon on shows it before the text; turning it off removes the icon and its gap.',
    controls: [check('icon', 'Show icon', true)],
    render(target, { icon }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          badge(doc, '', [
            ['text', 'Verified account'],
            ['variant', 'success'],
            ['appearance', 'soft'],
            ...(icon ? ([['icon', '✓']] as [string, string][]) : []),
          ]),
        ),
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', 'Verified account'],
      ['variant', 'success'],
      ['appearance', 'soft'],
      ['icon', '✓'],
    ]),
);
