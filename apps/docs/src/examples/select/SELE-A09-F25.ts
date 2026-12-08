import { selectDemo } from '../../lib/select-demo-kit.js';

const users = [
  {
    value: 'ada',
    label: 'Ada Lovelace',
    description: 'ada@example.com',
    badge: 'Admin',
  },
  {
    value: 'alan',
    label: 'Alan Turing',
    description: 'alan@example.com',
  },
  {
    value: 'grace',
    label: 'Grace Hopper',
    description: 'grace@example.com',
    badge: 'Editor',
  },
  { value: 'linus', label: 'Linus Torvalds', description: 'linus@example.com' },
];

export default selectDemo(
  'SELE-A09-F25',
  'Styling Hooks: CSS Parts, Tokens and Class Hooks',
  'Restyle through CSS parts and custom properties.',
  {
    attributes: [['label', 'Person']],
    options: users,
    props: { optionAvatar: 'photo' },
    setup: (el, target) => {
      const style = el.ownerDocument.createElement('style');
      style.textContent = `
        war-select.brand::part(trigger) { border-width: 2px; border-radius: 999px; }
        war-select.brand::part(option) { letter-spacing: 0.03em; }
        war-select.brand::part(description) { font-style: italic; }
        war-select.brand { --war-select-avatar-size: 2.25rem; }`;
      target.append(style);
    },
    actions: {
      brand: (el) => el.classList.add('brand'),
      default: (el) => el.classList.remove('brand'),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
