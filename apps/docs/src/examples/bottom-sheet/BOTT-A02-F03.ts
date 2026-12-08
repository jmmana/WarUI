import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A02-F03',
  title: 'Programmatic snap control',
  expected:
    'Move without a gesture; an unknown id returns a failure and nothing moves.',
  props: { snapPoints: 'peek:200px,half:60%,full:95%' },
  inside: [
    ['Go full', (s, k) => k.log(JSON.stringify(s.snapTo('full')))],
    ['Go peek', (s, k) => k.log(JSON.stringify(s.snapTo('peek')))],
    ['Unknown id', (s, k) => k.log(JSON.stringify(s.snapTo('nowhere')))],
  ],
});
