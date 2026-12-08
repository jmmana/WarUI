import {
  button,
  cardGroupExample,
  choice,
  demoCards,
  number,
} from '../../lib/card-group-example.js';

export default cardGroupExample({
  featureId: 'CARD-A06-F06',
  title: 'Staggered enter and exit animations for groups',
  expectedBehavior:
    'Showing the group animates the cards one after another; hiding does the same in reverse. Reduced motion turns it off.',
  controls: [
    number('stagger-delay', 'Delay (ms)', 80, 0, 500),
    choice('stagger', 'Stagger', 'both', ['none', 'enter', 'exit', 'both']),
  ],
  cards: demoCards('item', 6),
  apply(group, values, target) {
    group.staggerDelay = Number(values['stagger-delay']);
    group.stagger = String(values['stagger']) as 'both';
    button(target, 'Hide', () => void group.exit());
    button(target, 'Show', () => void group.enter());
  },
});
