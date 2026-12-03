import {
  badge,
  badgeExample,
  badgeSource,
  number,
  row,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A04-F07',
    title: 'Aggregate badges for groups',
    description:
      'aggregate points at a group container. The badge sums the value of the badges inside it and updates automatically when a child changes or is removed. Nested aggregate badges are not counted twice and very large sums are capped at max.',
    expectedBehavior:
      'The folder badge shows the sum of the three file badges. Changing the count control updates it; the sum is 3 + 4 + the chosen count.',
    controls: [number('count', 'Third file', 2, 0, 500)],
    render(target, { count }) {
      const doc = target.ownerDocument;
      const folder = doc.createElement('div');
      folder.id = 'war-badge-folder-demo';
      folder.style.display = 'flex';
      folder.style.gap = 'var(--war-space-sm)';
      const values = ['3', '4', String(count)];
      folder.append(
        ...values.map((value, index) =>
          badge(doc, '', [
            ['value', value],
            ['variant', 'neutral'],
            ['label', `file ${index + 1}`],
          ]),
        ),
      );
      const total = badge(doc, '', [
        ['aggregate', '#war-badge-folder-demo'],
        ['variant', 'primary'],
        ['label', 'in folder'],
      ]);
      target.append(row(doc, total, folder));
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['aggregate', '#folder'],
      ['variant', 'primary'],
      ['label', 'in folder'],
    ]),
);
