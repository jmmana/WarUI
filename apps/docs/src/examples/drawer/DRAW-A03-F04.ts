import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A03-F04',
  title: 'Min and Max Size Constraints',
  description: 'Keep a relative size within limits.',
  expected: 'The drawer asks for 60% but stays between 18rem and 28rem.',
  attributes: [
    ['size', '60%'],
    ['min-size', '18rem'],
    ['max-size', '28rem'],
  ],
});
