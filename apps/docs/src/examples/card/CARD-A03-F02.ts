import { cardExample, check } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A03-F02',
  title: 'Single selection within a group',
  expectedBehavior:
    'Selecting one card deselects the previous one in the group.',
  controls: [check('disabled-last', 'Disable the last plan', false)],
  attributes: {
    heading: 'Pro',
    selectable: '',
    name: 'plan',
    'roving-tabindex': '',
  },
  markup: '',
  group(card, values) {
    const group = card.ownerDocument.createElement('div');
    group.setAttribute('role', 'radiogroup');
    group.setAttribute('aria-label', 'Plans');
    group.style.cssText = 'display:grid;gap:0.5rem';
    ['Free', 'Pro', 'Team'].forEach((plan, index, all) => {
      const item = card.ownerDocument.createElement('war-card');
      item.setAttribute('heading', plan);
      item.setAttribute('selectable', '');
      item.setAttribute('name', 'plan');
      item.setAttribute('roving-tabindex', '');
      if (index === 0) item.setAttribute('selected', '');
      if (values['disabled-last'] && index === all.length - 1)
        item.setAttribute('disabled', '');
      group.append(item);
    });
    return group;
  },
});
