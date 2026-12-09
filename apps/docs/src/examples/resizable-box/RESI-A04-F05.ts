import {
  warResizableBoxExample,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A04-F05',
  'Dynamic `minWidth` / `maxWidth` / `minHeight` / `maxHeight` updates at runtime',
  'Re-evaluates and clamps current dimensions immediately when `minWidth`, `maxWidth`, `minHeight`, or `maxHeight` changes dynamically at runtime so the box never remains out of bounds after a constraint',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      button('Min width 250', () => {
        s.minWidth = 250;
        log('size now ' + size(s));
      });
      button('Max width 280', () => {
        s.maxWidth = 280;
        log('size now ' + size(s));
      });
      button('Clear limits', () => {
        s.minWidth = null;
        s.maxWidth = null;
      });
    },
    code: "button('Min width 250', () => { s.minWidth = 250; log('size now ' + size(s)); });\nbutton('Max width 280', () => { s.maxWidth = 280; log('size now ' + size(s)); });\nbutton('Clear limits', () => { s.minWidth = null; s.maxWidth = null; });",
  },
);
