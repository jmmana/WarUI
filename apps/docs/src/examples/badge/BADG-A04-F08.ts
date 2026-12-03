import {
  badge,
  badgeExample,
  badgeSource,
  check,
} from '../../lib/badge-example.js';

const ROWS: readonly [string, string][] = [
  ['Inbox', '12'],
  ['Drafts', '3'],
  ['Archive and long-term storage for old projects', '1'],
  ['Spam', '0'],
];

export default badgeExample(
  {
    featureId: 'BADG-A04-F08',
    title: 'Badge on tree and list rows',
    description:
      'column reserves the same inline size for every badge so values line up at the inline end of each row, whatever their width. Long row text truncates before the badge does, hide-zero removes empty badges, and the layout mirrors in RTL.',
    expectedBehavior:
      'All badges end at the same edge, with or without a column. Toggling Column off lets them shift with their width.',
    controls: [check('column', 'Align in a column', true)],
    render(target, { column }) {
      const doc = target.ownerDocument;
      const list = doc.createElement('ul');
      list.style.listStyle = 'none';
      list.style.margin = '0';
      list.style.padding = '0';
      list.style.maxInlineSize = '20rem';
      for (const [name, value] of ROWS) {
        const item = doc.createElement('li');
        item.style.display = 'flex';
        item.style.alignItems = 'center';
        item.style.justifyContent = 'space-between';
        item.style.gap = 'var(--war-space-sm)';
        const text = doc.createElement('span');
        text.textContent = name;
        text.style.minInlineSize = '0';
        text.style.overflow = 'hidden';
        text.style.textOverflow = 'ellipsis';
        text.style.whiteSpace = 'nowrap';
        item.append(
          text,
          badge(doc, '', [
            ['value', value],
            ['hide-zero', true],
            ['variant', 'primary'],
            ['label', `${name}: unread`],
            ...(column ? ([['column', '3']] as [string, string][]) : []),
          ]),
        );
        list.append(item);
      }
      target.append(list);
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['value', '12'],
      ['column', '3'],
      ['hide-zero', true],
      ['variant', 'primary'],
    ]),
);
