import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A07-F13',
  title: 'Staggered content entrance',
  description: 'stagger brings body children in one after another.',
  expected: 'The paragraph, field and buttons appear in sequence.',
  attributes: [['stagger', true]],
  inside: [['One more item', () => {}]],
});
