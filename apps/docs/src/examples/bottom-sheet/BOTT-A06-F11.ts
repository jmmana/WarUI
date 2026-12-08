import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A06-F11',
  title: 'Nested surface displacement',
  expected:
    'Opening the child lifts only the parent by a bounded amount; closing restores it.',
  body: (k) => {
    const child = k.el(
      'war-bottom-sheet',
      {
        heading: 'Child',
        contained: '',
        'snap-points': '150px',
        'displace-parent': '40',
      },
      k.p('The parent moved up.'),
    );
    k.stage.append(child);
    return [k.button('Open child', () => child.openSheet())];
  },
});
