import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A03-F12',
  title: 'Drag and drop between windows',
  description:
    'Items dragged from one window are highlighted and delivered to another by event.',
  expected: 'Drag a file from the first window onto the second.',
  events: ['war-drop'],
  windows: [
    {
      heading: 'Files',
      x: '10',
      y: '10',
      content:
        '<ul><li draggable="true">report.pdf</li><li draggable="true">photo.png</li></ul>',
    },
    {
      heading: 'Upload',
      dropTarget: true,
      x: '300',
      y: '60',
      content: '<ul aria-label="Received"></ul>',
    },
  ],
  setup: ({ wins }) => {
    for (const item of wins[0]!.querySelectorAll('li'))
      item.addEventListener('dragstart', (e) =>
        e.dataTransfer?.setData('text/plain', item.textContent ?? ''),
      );
    wins[1]!.addEventListener('war-drop', (event) => {
      const row = wins[1]!.ownerDocument.createElement('li');
      row.textContent = (event as CustomEvent).detail.data;
      wins[1]!.querySelector('ul')?.append(row);
    });
  },
});
