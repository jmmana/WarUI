import {
  avatar,
  avatarExample,
  avatarSource,
  check,
  panel,
} from '../../lib/avatar-example.js';

const STATUSES = ['online', 'away', 'busy', 'offline'];

export default avatarExample(
  {
    featureId: 'AVAT-A05-F09',
    title: 'High contrast and forced colours',
    description:
      'Borders, focus, selection and status use system colours under forced-colors. Statuses differ by glyph and text, and selection by a check mark and a thicker border, never by colour alone.',
    expectedBehavior:
      'With the monochrome preview on, every status stays distinguishable and the selected avatar keeps its check mark.',
    controls: [check('monochrome', 'Monochrome preview', true)],
    render(target, { monochrome }) {
      const doc = target.ownerDocument;
      const row = doc.createElement('div');
      row.style.display = 'flex';
      row.style.gap = 'var(--war-space-md)';
      row.style.filter = monochrome === true ? 'grayscale(1)' : 'none';
      for (const status of STATUSES)
        row.append(
          avatar(doc, '', [
            ['name', `User ${status}`],
            ['status', status],
            ['size', 'lg'],
            ...(status === 'busy'
              ? ([
                  ['selectable', true],
                  ['selected', true],
                ] as [string, true][])
              : []),
          ]),
        );
      target.append(panel(doc, row));
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Ana Lopez'],
      ['status', 'busy'],
      ['selectable', true],
      ['selected', true],
    ]),
);
