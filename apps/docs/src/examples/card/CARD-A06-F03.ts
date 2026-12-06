import {
  button,
  cardGroupExample,
  check,
  choice,
  demoCards,
  status,
} from '../../lib/card-group-example.js';

export default cardGroupExample({
  featureId: 'CARD-A06-F03',
  title: 'Controlled expansion from external state',
  expectedBehavior:
    'The group follows the external value; clicking a card only requests a change that the page applies.',
  controls: [
    choice('expanded-id', 'Open card', 'question2', [
      '',
      'question1',
      'question2',
      'question3',
    ]),
    check('focus-expanded', 'Move focus to the opened card', false),
  ],
  attributes: { label: 'Questions', controlled: '', 'exclusive-expand': '' },
  cards: demoCards('question', 3, { collapsible: '' }),
  apply(group, values, target) {
    group.expandedId = String(values['expanded-id']);
    group.focusExpanded = values['focus-expanded'] === true;
    const line = status(target, `Open: ${group.expandedId || 'none'}`);
    group.addEventListener('war-group-expansion-change', (event) => {
      const next = (event as CustomEvent<{ expandedId: string }>).detail
        .expandedId;
      group.expandedId = next;
      line.textContent = `Open: ${next || 'none'}`;
    });
    button(target, 'Deep link to question 3', () => {
      group.expandedId = 'question3';
      line.textContent = 'Open: question3';
    });
  },
});
