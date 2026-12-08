import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A08-F10',
  title: 'Templates and slots',
  description:
    'Header, icon, actions, footer and empty content can be replaced; defaults stay when unused.',
  expected: 'Fill the empty window, and compare with the custom header.',
  windows: [
    {
      heading: 'Empty',
      x: '10',
      y: '10',
      content: '<em slot="empty">Nothing here yet.</em>',
    },
    {
      heading: 'Custom',
      x: '280',
      y: '10',
      content:
        '<strong slot="header">★ My header</strong><span slot="icon">☂</span>Body<button slot="footer">OK</button>',
    },
  ],
  setup: ({ wins, button }) => {
    button('Add content', () => wins[0]!.append('First item.'));
  },
});
