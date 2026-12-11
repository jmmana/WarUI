import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A17-F21',
  'Nested Theme Scopes',
  'The nearest data-war-theme ancestor wins: a dark card inside a light page.',
  {
    attributes: [['label', 'Inside the dark card']],
    options: ['One', 'Two'],
    setup: (el, target) => {
      target.setAttribute('data-war-theme', 'light');
      const card = document.createElement('div');
      card.setAttribute('data-war-theme', 'dark');
      el.replaceWith(card);
      card.append(el);
    },
    state: (el) =>
      `scope: ${el.closest('[data-war-theme]')?.getAttribute('data-war-theme')}`,
  },
);
