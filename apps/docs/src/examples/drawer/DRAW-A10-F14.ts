import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A10-F14',
  title: 'Locale-aware direction detection',
  description: 'lang alone sets the direction.',
  expected: 'lang="ar" puts the end drawer on the left.',
  attributes: [['lang', 'ar']],
});
