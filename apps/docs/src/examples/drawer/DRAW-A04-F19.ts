import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A04-F19',
  title: 'Android system back closes the drawer',
  description:
    'close-on-back adds one history entry while open, so the system Back gesture closes the drawer instead of leaving the page.',
  expected:
    'Open the drawer, then press Simulate back: it closes and the URL is unchanged. Closing by Escape or the button removes the entry again.',
  attributes: [
    ['close-on-back', true],
    ['placement', 'left'],
  ],
  actions: [['Simulate back', () => history.back()]],
});
