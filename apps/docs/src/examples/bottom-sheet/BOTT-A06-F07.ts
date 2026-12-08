import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A06-F07',
  title: 'Persisted sheet preferences',
  expected:
    'The detent you leave it at is remembered under this key; reset forgets only this one.',
  props: { snapPoints: 'peek:200px,full:90%', storageKey: 'bott-a06-f07' },
  inside: [['Reset preference', (s) => s.resetPreference()]],
});
