import {
  action,
  check,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A08-F12',
    title: 'Composition in cards, lists and table cells',
    description:
      'The same skeleton inside an article, a list item and a table cell, keeping the parent semantics.',
    expectedBehavior:
      'Placeholders fit each container and give way to the real content when loading ends.',
    controls: [check('loading', 'Loading', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const make = (tag: string, text: string) => {
        const content = doc.createElement(tag);
        content.textContent = text;
        const el = skeleton(doc, [['lines', '2']], content);
        el.loading = values.loading === true;
        return el;
      };
      const article = doc.createElement('article');
      const heading = make('h3', 'Quarterly report');
      article.append(heading);
      const list = doc.createElement('ul');
      const item = doc.createElement('li');
      const itemSkeleton = make('span', 'First task');
      item.append(itemSkeleton);
      list.append(item);
      const table = doc.createElement('table');
      const row = table.createTBody().insertRow();
      const cell = row.insertCell();
      const cellSkeleton = make('b', '42');
      cell.append(cellSkeleton);
      const all = [heading, itemSkeleton, cellSkeleton];
      target.append(
        stack(
          doc,
          article,
          list,
          table,
          action(doc, 'Toggle Loading', () => {
            for (const el of all) el.loading = !el.loading;
          }),
        ),
      );
    },
  },
  (frame) => skeletonSource(frame, '', [['loading', true]]),
);
