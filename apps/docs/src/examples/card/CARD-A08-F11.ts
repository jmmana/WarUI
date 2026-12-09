import { cardExample, check } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A08-F11',
  title: 'Token inspection and documentation helper',
  expectedBehavior:
    'The inspector lists every token with its description, property and current value.',
  controls: [check('inspect', 'Open inspector', true)],
  attributes: { heading: 'Inspector' },
  markup: '',
  sourceAttributes: { heading: 'Inspector' },
  apply: (card, values) => {
    card.removeAttribute('inspect');
    if (!values.inspect) return;
    card.style.setProperty('--war-card-radius', '1rem');
    const host = card as HTMLElement & {
      inspectTokens?: () => Array<{
        name: string;
        value: string;
        source: string;
        description: string;
      }>;
    };
    queueMicrotask(() => {
      const list = card.ownerDocument.createElement('ul');
      list.slot = 'body';
      for (const token of host.inspectTokens?.().slice(0, 12) ?? []) {
        const item = card.ownerDocument.createElement('li');
        item.textContent = `${token.name} = ${token.value || '(default)'} [${token.source}] ${token.description}`;
        list.append(item);
      }
      card.append(list);
    });
  },
});
