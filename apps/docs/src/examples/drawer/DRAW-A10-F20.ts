import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A10-F20',
  title: 'Text expansion and long-label resilience',
  description: 'Long translations wrap.',
  expected: 'The long German heading wraps and the close button stays visible.',
  attributes: [
    ['heading', 'Benachrichtigungseinstellungen und Datenschutzbestimmungen'],
    ['size', '16rem'],
  ],
});
