import {
  warResizableBoxExample,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A04-F09',
  'Full-width (`width="100%"`) responsive container with vertical resize (`handles="s"`)',
  'Supports a full-width container (`width="100%"`) paired with vertical resizing (`handles="s"`, `minHeight="120px"`, `maxHeight="520px"`) for expandable code editors, log consoles, or preview drawers t',
  {
    attributes: [
      ['width', '100%'],
      ['handles', 's'],
      ['min-height', '80'],
      ['max-height', '320'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Drag the bottom edge', async () => {
        await drag(s, 's', 0, 90);
        log(`full width, ${size(s)}`);
      });
    },
    code: "button('Drag the bottom edge', async () => { await drag(s, 's', 0, 90); log(`full width, ${size(s)}`); });",
  },
);
