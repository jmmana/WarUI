import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A06-F05',
  'Exposed parts',
  'Exposes the main pieces of the WarGridSystem, such as the container, rows, columns, gutters and breakpoints, as named parts that the page can style from outside without touching internals.',
  {
    setup: async (demo) => {
      const { s, log, button, stage, doc } = demo;
      const style = doc.createElement('style');
      style.textContent =
        'war-grid-system.parts::part(container){outline:2px dashed orange;outline-offset:2px}';
      stage.append(style);
      button('Style ::part(container)', () => {
        s.classList.toggle('parts');
        log('::part(container) styled from the page');
      });
    },
    code: "const style = doc.createElement('style');\nstyle.textContent = 'war-grid-system.parts::part(container){outline:2px dashed orange;outline-offset:2px}';\nstage.append(style);\nbutton('Style ::part(container)', () => { s.classList.toggle('parts'); log('::part(container) styled from the page'); });",
  },
);
