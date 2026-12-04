import {
  block,
  check,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A04-F10',
    title: 'Sticky or pinned header and footer item in a vertical stack',
    description:
      'A child with data-war-sticky="start" or "end" stays pinned inside a scrolling stack (max-height with overflow auto).',
    expectedBehavior:
      'The header stays pinned at the top while the items scroll underneath.',
    controls: [check('sticky', 'Sticky header', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['gap', 'sm'],
          ['max-height', '260px'],
          ['overflow', 'auto'],
        ],
        0,
      );
      const header = block(doc, 'Summary: 12 items');
      header.style.fontWeight = '600';
      if (values['sticky'] === true) header.dataset['warSticky'] = 'start';
      element.append(header);
      for (let i = 1; i <= 12; i++) {
        const item = doc.createElement('label');
        const input = doc.createElement('input');
        input.type = 'checkbox';
        item.append(input, ` Task ${i}`);
        element.append(item);
      }
      target.append(element);
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['max-height', '260px'],
      ['overflow', 'auto'],
    ]),
);
