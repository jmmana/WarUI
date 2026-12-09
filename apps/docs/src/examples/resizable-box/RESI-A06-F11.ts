import {
  warResizableBoxExample,
  drag,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A06-F11',
  'Active drag highlight feedback (`data-war-resizing="true"`)',
  'Applies a clean active resizing visual state and sets `data-war-resizing="true"` on the host element while a pointer or keyboard resize drag is underway, clearing it cleanly when released or canceled.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Drag and read the attribute', async () => {
        s.addEventListener(
          'war-resize',
          () =>
            log('data-war-resizing: ' + s.hasAttribute('data-war-resizing')),
          { once: true },
        );
        await drag(s, 'se', 20, 20);
        log('after: ' + s.hasAttribute('data-war-resizing'));
      });
      button('Highlight token', () =>
        s.style.setProperty('--war-resi-handle-active', 'orange'),
      );
    },
    code: "button('Drag and read the attribute', async () => { s.addEventListener('war-resize', () => log('data-war-resizing: ' + s.hasAttribute('data-war-resizing')), { once: true }); await drag(s, 'se', 20, 20); log('after: ' + s.hasAttribute('data-war-resizing')); });\nbutton('Highlight token', () => s.style.setProperty('--war-resi-handle-active', 'orange'));",
  },
);
