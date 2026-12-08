import { WarCard } from '@warlockcode/warui';
import {
  button,
  cardGroupExample,
  check,
  demoCards,
  text,
} from '../../lib/card-group-example.js';

export default cardGroupExample({
  featureId: 'CARD-A06-F04',
  title: 'Dynamic content updates without remount',
  expectedBehavior:
    'bind() updates the card in place: the card keeps focus and is announced when live updates are on.',
  controls: [
    text('heading', 'Heading', 'Home 0 - Away 0'),
    check('live-updates', 'Announce updates', true),
  ],
  cards: demoCards('match', 1, { interactive: '' }),
  apply(group, values, target) {
    const card = group.cards()[0] as WarCard | undefined;
    if (!card) return;
    card.liveUpdates = values['live-updates'] === true;
    card.heading = String(values['heading']);
    let home = 0;
    button(target, 'Score a goal', () => {
      home += 1;
      card.bind({ heading: `Home ${home} - Away 0`, body: `Goal ${home}` });
    });
  },
});
