import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A08-F05',
  title: 'Exposed parts',
  description:
    'Frame, header, heading, buttons, body, footer and grips are styleable parts.',
  expected: 'Apply a page stylesheet that uses ::part().',
  windows: [{ resizable: true }],
  setup: ({ win, stage, button }) => {
    win.classList.add('parts-demo');
    button('Style parts', () => {
      const style = stage.ownerDocument.createElement('style');
      style.textContent =
        '.parts-demo::part(header){border-block-end:4px double}.parts-demo::part(heading){text-transform:uppercase}.parts-demo::part(body){font-style:italic}';
      stage.append(style);
    });
  },
});
