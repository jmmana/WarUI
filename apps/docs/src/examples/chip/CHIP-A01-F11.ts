import {
  check,
  chip,
  chipExample,
  chipSource,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A01-F11',
    title: 'Suggestion chip',
    description:
      'A suggestion chip offers a quick value. Clicking it emits war-suggest, and the host inserts the value.',
    expectedBehavior:
      'Clicking a suggestion appends its value to the field; with the list empty only a hint is shown.',
    controls: [check('empty', 'Empty list')],
    render(target, { empty }) {
      const doc = target.ownerDocument;
      const field = doc.createElement('input');
      field.type = 'text';
      field.setAttribute('aria-label', 'Message');
      const list = row(doc);
      const suggestions = empty ? [] : ['Thanks!', 'On my way', 'Sounds good'];
      for (const text of suggestions) {
        const el = chip(doc, '', [
          ['label', text],
          ['variant', 'suggestion'],
        ]);
        el.addEventListener('war-suggest', (event) => {
          const { value } = (event as CustomEvent<{ value: string }>).detail;
          field.value = field.value ? `${field.value} ${value}` : value;
        });
        list.append(el);
      }
      if (!suggestions.length) list.textContent = 'No suggestions';
      target.append(field, list);
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Thanks!'],
      ['variant', 'suggestion'],
    ]),
);
