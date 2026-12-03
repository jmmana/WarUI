import {
  badge,
  badgeExample,
  badgeSource,
  check,
  row,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A05-F09',
    title: 'High contrast and forced colours',
    description:
      'In forced-colours mode the badge uses system colours: borders in the text colour, a Highlight focus ring, and outlined badges with a dashed border. Status is never carried by colour alone; each status has its own glyph. forced-preview previews this without changing the system setting.',
    expectedBehavior:
      'With the preview on, every status stays visible and distinguishable by its glyph and border; the focused badge has a clear ring.',
    controls: [check('preview', 'Forced-colours preview', true)],
    render(target, { preview }) {
      const doc = target.ownerDocument;
      const items = ['online', 'busy', 'away', 'error', 'offline'].map((status) =>
        badge(doc, '', [
          ['status', status],
          ['appearance', status === 'offline' ? 'outlined' : 'filled'],
          ['tooltip', `Status ${status}`],
          ...(preview ? ([['forced-preview', true]] as [string, true][]) : []),
        ]),
      );
      target.append(row(doc, ...items));
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['status', 'busy'],
      ['tooltip', 'Status busy'],
      ['forced-preview', true],
    ]),
);
