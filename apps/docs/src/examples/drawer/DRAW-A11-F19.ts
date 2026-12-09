import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A11-F19',
  title: 'Custom brand theme from a design-token file',
  description: 'Apply a token object as custom properties.',
  expected: 'The brand tokens restyle the drawer.',
  setup: (drawer, log) => {
    const brand = {
      background: '#7f1d1d',
      color: '#fef2f2',
      radius: '0.75rem',
      padding: '1.5rem',
    };
    for (const [token, value] of Object.entries(brand))
      drawer.style.setProperty(`--war-drawer-${token}`, value);
    log(JSON.stringify(brand));
  },
});
