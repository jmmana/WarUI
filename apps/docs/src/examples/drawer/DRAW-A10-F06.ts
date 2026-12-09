import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A10-F06',
  title: 'Global message bundle registration and runtime locale switching',
  description: 'Register text once, then change lang at runtime.',
  expected: 'The close button name changes with the language.',
  setup: (drawer, log) => {
    (
      drawer.constructor as unknown as {
        registerMessages?: (l: string, m: Record<string, string>) => void;
      }
    ).registerMessages?.('fr', { drawerClose: 'Fermer le panneau' });
    log('French registered');
  },
  inside: [
    ['English', (d) => (d.lang = 'en')],
    ['Español', (d) => (d.lang = 'es')],
    ['Français', (d) => (d.lang = 'fr')],
  ],
});
