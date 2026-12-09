import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A01-F02',
  title: 'Nonmodal dock',
  expected:
    'Open the inspector, then use the map: no scrim is created and the note you typed stays.',
  props: {
    modal: false,
    snapPoints: 'peek:140px,half:60%',
    heading: 'Inspector',
  },
  body: (k) => [k.field('Inspector note')],
  outside: [['Pan the map', (_s, k) => k.log('map panned')]],
});
