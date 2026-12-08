import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A07-F04',
  title:
    'Keyboard-accessible drag handle & detent stepping (ArrowUp, ArrowDown, Home, End)',
  expected:
    'Focus the handle and use the arrow keys, Home and End; below the lowest detent it closes.',
  props: {
    snapPoints: [
      { id: 'peek', size: 200 },
      { id: 'half', size: '60%', label: 'Half expanded' },
      { id: 'full', size: '95%' },
    ],
  },
});
