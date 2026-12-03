import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A07-F07',
  'Plural-aware messages',
  'The message changes form with the count in each language.',
  {
    name: 'count',
    label: 'Count',
    type: 'number',
    default: 5,
    min: -5,
    max: 30,
  },
  { locale: 'pl' },
  (panel, value, target) => {
    const issues = panel.setMessages('pl', {
      items: {
        type: 'plural',
        argument: 'count',
        variants: {
          one: '# element',
          few: '# elementy',
          many: '# elementów',
          other: '# elementu',
        },
      },
      broken: { type: 'plural', argument: 'count', variants: { one: 'x' } },
    });
    const out = target.ownerDocument.createElement('output');
    const count = Number(value);
    out.textContent = `${panel.formatMessage('items', { count })} (${panel.pluralCategory(count)}); rejected: ${Object.keys(issues).join(', ')}`;
    target.append(out);
  },
);
