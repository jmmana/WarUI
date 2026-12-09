import {
  button,
  cardGroupExample,
  demoCards,
  makeCard,
  status,
} from '../../lib/card-group-example.js';

export default cardGroupExample({
  featureId: 'CARD-A06-F11',
  title: 'Batch updates with single reflow',
  expectedBehavior:
    'One batch removes three cards and adds five; the group lays out once, after the batch ends.',
  controls: [],
  cards: demoCards('old', 3),
  apply(group, _values, target) {
    let layouts = 0;
    const line = status(target, 'Layout passes: 0');
    group.addEventListener('war-group-layout', () => {
      layouts += 1;
      line.textContent = `Layout passes: ${layouts}, cards: ${group.cards().length}`;
    });
    let batchNumber = 0;
    button(target, 'Run batch', () => {
      batchNumber += 1;
      group.batch(() => {
        for (const card of group.cards().slice(0, 3)) card.remove();
        for (const card of demoCards(`new${batchNumber}-`, 5))
          group.append(makeCard(target.ownerDocument, card));
      });
    });
  },
});
