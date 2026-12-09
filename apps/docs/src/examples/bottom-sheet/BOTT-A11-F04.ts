import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A11-F04',
  title:
    'Deterministic lifecycle cleanup & listener/scroll-lock disposal (disconnectedCallback)',
  expected:
    'Remove an open sheet: lock and listeners are released; put it back and it works once.',
  page: true,
  outside: [
    [
      'Open, remove, reattach',
      async (s, k) => {
        await s.openSheet();
        s.remove();
        k.log(
          `removed, page overflow "${k.doc.documentElement.style.overflow}"`,
        );
        k.stage.append(s);
        await s.closeSheet();
        k.log(`reattached and closed: ${s.state}`);
      },
    ],
  ],
});
