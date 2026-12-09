import {
  warResizableBoxExample,
  drag,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A01-F09',
  'Cursor feedback during hover and active drag (`col-resize`, `row-resize`, `nwse-resize`, `nesw-resize`)',
  'Applies appropriate directional resize cursors (`col-resize`, `row-resize`, `nwse-resize`, `nesw-resize`) on each handle and maintains consistent cursor feedback across the document while a pointer dr',
  {
    attributes: [['handles', 'all']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      button('Cursor of each handle', () =>
        log(
          s
            .getHandles()
            .map(
              (h) =>
                `${h}: ${getComputedStyle(s.shadowRoot!.querySelector(`.handle.${h}`)!).cursor}`,
            )
            .join(', '),
        ),
      );
      button('While dragging', async () => {
        await drag(s, 'se', 10, 10);
        log('data-war-resizing is set during a drag');
      });
    },
    code: "await s.updateComplete;\nbutton('Cursor of each handle', () => log(s.getHandles().map((h) => `${h}: ${getComputedStyle(s.shadowRoot!.querySelector(`.handle.${h}`)!).cursor}`).join(', ')));\nbutton('While dragging', async () => { await drag(s, 'se', 10, 10); log('data-war-resizing is set during a drag'); });",
  },
);
