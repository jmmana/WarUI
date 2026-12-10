import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A08-F05',
  'Blazor integration',
  'Items pass as a parameter and layout events raise a callback.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.replaceChildren();
      s.items = [
        { id: 1, text: 'One', span: 4 },
        { id: 2, text: 'Two', span: 4 },
        { id: 3, text: 'Three', span: 4 },
      ];
      s.addEventListener('war-layout-change', () =>
        log(
          'EventCallback handler: war-layout-change, order ' +
            s.getLayout().order.join(','),
        ),
      );
      button('Update items from state', () => {
        s.items = [...s.items].reverse();
      });
      button('Move first cell', () => {
        s.move(0, 1);
      });
    },
    code: "await s.updateComplete;\ns.replaceChildren();\ns.items = [{ id: 1, text: 'One', span: 4 }, { id: 2, text: 'Two', span: 4 }, { id: 3, text: 'Three', span: 4 }];\ns.addEventListener('war-layout-change', () => log('EventCallback handler: war-layout-change, order ' + s.getLayout().order.join(',')));\nbutton('Update items from state', () => { s.items = [...s.items].reverse(); });\nbutton('Move first cell', () => { s.move(0, 1); });",
  },
);
