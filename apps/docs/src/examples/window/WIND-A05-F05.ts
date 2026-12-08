import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A05-F05',
  title: 'Tool palette',
  description:
    'A small always-on-top window with collapsible sections that can dock or float.',
  expected: 'Collapse a section, dock the palette and float it again.',
  windows: [
    { heading: 'Document', x: '20', y: '20', width: '300', height: '260' },
    {
      heading: 'Tools',
      alwaysOnTop: true,
      density: 'compact',
      width: '180',
      height: '220',
      x: '340',
      y: '40',
      content:
        '<details open><summary>Brush</summary><label>Size <input type="range"></label></details><details><summary>Layers</summary><p>Background</p></details>',
    },
  ],
  setup: ({ wins, button }) => {
    const tools = wins[1]!;
    button('Dock', () => {
      tools.noDrag = true;
      const area = tools.area();
      tools.setBounds({
        x: area.width - 180,
        y: 0,
        width: 180,
        height: area.height,
      });
    });
    button('Float', () => {
      tools.noDrag = false;
      tools.setBounds({ x: 340, y: 40, height: 220 });
    });
  },
});
