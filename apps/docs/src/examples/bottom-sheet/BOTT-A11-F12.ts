import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A11-F12',
  title:
    'Dev-mode configuration diagnostics for conflicting modal, backdrop & detent props',
  expected:
    'In development mode a configuration that traps the user warns; a valid one is silent.',
  props: { dismissible: false, closeButton: false },
  controls: [
    {
      type: 'checkbox',
      name: 'dismissible',
      label: 'Dismissible',
      default: false,
    },
  ],
  outside: [
    [
      'Open with dev warnings',
      async (s, k) => {
        const { setDevMode } = await import('@warlockcode/warui');
        const warn = console.warn;
        console.warn = (message: string) => k.log(message);
        setDevMode(true);
        try {
          await s.openSheet();
        } finally {
          setDevMode(false);
          console.warn = warn;
        }
      },
    ],
  ],
  inside: [['Close', (s) => s.closeSheet()]],
});
