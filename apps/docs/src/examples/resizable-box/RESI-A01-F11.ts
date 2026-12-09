import {
  warResizableBoxExample,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A01-F11',
  'Collapsible threshold / minimum-size behavior (`minWidth`, `minHeight`)',
  'Enforces minimum width (`minWidth`) and minimum height (`minHeight`) during pointer, touch, and keyboard resizing so a container never collapses below its minimum bound unless explicitly allowed.',
  {
    attributes: [
      ['min-width', '200'],
      ['min-height', '120'],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Drag far smaller', async () => {
        await drag(s, 'se', -300, -200);
        log('stopped at the minimum: ' + size(s));
      });
      button('Lower the minimum to 60', async () => {
        s.minWidth = 60;
        s.minHeight = 60;
        await drag(s, 'se', -300, -200);
        log('new minimum: ' + size(s));
      });
    },
    code: "button('Drag far smaller', async () => { await drag(s, 'se', -300, -200); log('stopped at the minimum: ' + size(s)); });\nbutton('Lower the minimum to 60', async () => { s.minWidth = 60; s.minHeight = 60; await drag(s, 'se', -300, -200); log('new minimum: ' + size(s)); });",
  },
);
