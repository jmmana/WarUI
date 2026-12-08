import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A01-F02',
  title: 'Title, icon and header content',
  description:
    'Heading, subtitle and icon; long titles are truncated with a tooltip and can change live.',
  expected: 'Rename the window and see the header follow.',
  windows: [
    {
      heading: 'Quarterly report with a very long document name.docx',
      subtitle: 'Shared folder',
      icon: '▤',
    },
  ],
  setup: ({ win, button }) => {
    button('Rename', () => {
      win.heading = 'Renamed.docx';
    });
  },
});
