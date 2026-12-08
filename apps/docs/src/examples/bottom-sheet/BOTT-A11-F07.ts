import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A11-F07',
  title: 'Deterministic testing hooks (data-war-* attributes & WarUITestMode)',
  expected:
    'The host reflects open, state, detent and modal; test mode makes transitions instant.',
  props: { snapPoints: 'half:50%,full:85%' },
  setup: (sheet, k) =>
    sheet.addEventListener('war-snap-settle', () =>
      k.log(JSON.stringify({ ...sheet.dataset })),
    ),
  outside: [
    [
      'Enable test mode and open',
      async (s) => {
        const { WarUITestMode } = await import('@warlockcode/warui');
        WarUITestMode.instantTransitions = true;
        try {
          await s.openSheet();
        } finally {
          WarUITestMode.instantTransitions = false;
        }
      },
    ],
  ],
});
