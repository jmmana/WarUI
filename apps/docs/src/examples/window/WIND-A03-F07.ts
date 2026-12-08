import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A03-F07',
  title: 'Parent and child windows',
  description:
    'Children stay above their parent and close with it; a modal child blocks only the parent.',
  expected:
    'The parent is blocked while the child is open; closing the parent closes both.',
  windows: [
    {
      id: 'demo-parent',
      heading: 'Parent',
      x: '10',
      y: '10',
      width: '340',
      height: '240',
      content: '<button>Parent button</button>',
    },
    {
      heading: 'Child',
      parentId: 'demo-parent',
      modal: true,
      x: '120',
      y: '90',
    },
  ],
});
