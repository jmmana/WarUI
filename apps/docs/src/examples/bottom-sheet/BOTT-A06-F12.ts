import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A06-F12',
  title: 'Session expiration',
  expected:
    'Confirm before the deadline; at expiry the actions lock and one event fires. Extend to keep it alive.',
  props: { actions: [{ id: 'confirm', label: 'Confirm', primary: true }] },
  outside: [
    [
      'Open with 8 s deadline',
      (s) => {
        s.expiresAt = Date.now() + 8000;
        return s.openSheet();
      },
    ],
  ],
  inside: [
    ['Extend 5 s', (s, k) => k.log(`extended: ${s.extendSession(5000)}`)],
  ],
});
