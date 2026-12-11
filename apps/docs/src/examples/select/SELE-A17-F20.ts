import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A17-F20',
  'Portaled Dropdown Theme Inheritance',
  'The portal root copies theme, direction and density from the host.',
  {
    attributes: [['label', 'Portaled']],
    options: ['One', 'Two'],
    setup: (el, target) => {
      target.setAttribute('data-war-theme', 'dark');
      target.setAttribute('dir', 'rtl');
      el.setAttribute('data-war-theme', 'dark');
    },
    state: (el) =>
      `theme: ${el.getAttribute('data-war-theme')}, dir: ${el.closest('[dir]')?.getAttribute('dir')}`,
  },
);
