import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A04-F05',
  'Save and restore layouts',
  'Exports and imports the layout as data and remembers it under a host key. Schema is checked.',
  {
    attributes: [
      ['persist-key', 'warui-grid-system-demo'],
      ['reorderable', ''],
      ['resizable-cells', ''],
    ],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      let saved = s.getLayout();
      button('Move and resize', () => {
        s.move(0, 3);
        s.resizeCell('2', 6);
        log(s.getLayout().order.join(','));
      });
      button('Save', () => {
        saved = s.getLayout();
        log('saved ' + saved.order.join(','));
      });
      button('Restore', () => {
        s.setLayout(saved);
        log('restored ' + s.getLayout().order.join(','));
      });
      log('With persist-key the layout is also kept in localStorage.');
    },
    code: "await s.updateComplete;\nlet saved = s.getLayout();\nbutton('Move and resize', () => { s.move(0, 3); s.resizeCell('2', 6); log(s.getLayout().order.join(',')); });\nbutton('Save', () => { saved = s.getLayout(); log('saved ' + saved.order.join(',')); });\nbutton('Restore', () => { s.setLayout(saved); log('restored ' + s.getLayout().order.join(',')); });\nlog('With persist-key the layout is also kept in localStorage.');",
  },
);
