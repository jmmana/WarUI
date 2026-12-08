import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A04-F08',
  title: 'Headless surface composition',
  expected:
    'headless renders your own surface at the resolved height; leave out data-war-body to see the error.',
  props: { headless: true, snapPoints: 'half:60%' },
  body: (k) => [
    k.el(
      'div',
      {
        slot: 'surface',
        style: 'display:flex;flex-direction:column;height:100%;padding:1rem',
      },
      k.el('strong', {}, 'My own chrome'),
      k.el(
        'div',
        { 'data-war-body': '', style: 'overflow:auto;flex:1' },
        ...k.rows(20),
      ),
      k.button('Close', () => k.sheet.closeSheet('button')),
    ),
  ],
});
