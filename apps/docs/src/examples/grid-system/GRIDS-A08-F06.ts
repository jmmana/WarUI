import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A08-F06',
  'Forms and state integration',
  'The layout is plain data: track it as dirty, reset it and apply outside updates.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      const saved = s.getLayout();
      const dirty = () =>
        JSON.stringify(s.getLayout()) !== JSON.stringify(saved);
      s.addEventListener('war-layout-change', () => log(`dirty = ${dirty()}`));
      button('Move first cell', () => {
        s.move(0, 1);
      });
      button('Reset to saved', () => {
        s.setLayout(saved);
        log(`dirty = ${dirty()}`);
      });
    },
    code: "await s.updateComplete;\nconst saved = s.getLayout();\nconst dirty = () => JSON.stringify(s.getLayout()) !== JSON.stringify(saved);\ns.addEventListener('war-layout-change', () => log(`dirty = ${dirty()}`));\nbutton('Move first cell', () => { s.move(0, 1); });\nbutton('Reset to saved', () => { s.setLayout(saved); log(`dirty = ${dirty()}`); });",
  },
);
