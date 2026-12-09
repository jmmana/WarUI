import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A10-F04',
  title: 'Localisable close button label',
  description: 'close-label replaces the built-in name.',
  expected: 'The close button is named Fermer.',
  attributes: [['close-label', 'Fermer']],
});
