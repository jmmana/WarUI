import { warDockExample, addTabs } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A14-F22',
  'Accessible overflow menu',
  'The overflow button is a menu button with aria-expanded; Escape closes the menu.',
  {
    attributes: [['overflow', 'menu']],
    setup: ({ s, log, button }) => {
      addTabs(s, 14);
      button('Read overflow button', async () => {
        await s.updateComplete;
        const more = s.shadowRoot?.querySelector('[aria-haspopup=menu]');
        log(`expanded: ${more?.getAttribute('aria-expanded')}`);
      });
    },
    code: "addTabs(s, 14);\nbutton('Read overflow button', async () => {\n  await s.updateComplete;\n  const more = s.shadowRoot?.querySelector('[aria-haspopup=menu]');\n  log(`expanded: ${more?.getAttribute('aria-expanded')}`);\n});",
  },
);
