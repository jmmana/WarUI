import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A07-F12',
  title:
    'Dev-mode accessibility diagnostics (missing dialog label & tiny touch target warnings)',
  expected:
    'In development mode a sheet without a name warns; naming it silences the warning.',
  props: { heading: '' },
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
  inside: [
    [
      'Add a name and close',
      (s) => {
        s.label = 'Filters';
        return s.closeSheet();
      },
    ],
  ],
});
