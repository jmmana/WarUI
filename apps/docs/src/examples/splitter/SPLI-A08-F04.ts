import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A08-F04',
  'Density and size scales',
  'density and size scale the headers and text.',
  {
    setup: ({ s, log, button }) => {
      s.firstElementChild!.setAttribute('data-closable', '');
      const read = () =>
        log(
          `header ${Math.round(s.shadowRoot!.querySelector('.head')!.getBoundingClientRect().height)}px`,
        );
      for (const density of ['compact', 'spacious'] as const)
        button(density, async () => {
          s.density = density;
          await s.updateComplete;
          read();
        });
      for (const size of ['sm', 'lg'] as const)
        button(size, async () => {
          s.size = size;
          await s.updateComplete;
          log(`${size}: text ${getComputedStyle(s).fontSize}`);
        });
    },
    code: "s.firstElementChild!.setAttribute('data-closable', '');\nconst read = () => log(`header ${Math.round(s.shadowRoot!.querySelector('.head')!.getBoundingClientRect().height)}px`);\nfor (const density of ['compact', 'spacious'] as const) button(density, async () => { s.density = density; await s.updateComplete; read(); });\nfor (const size of ['sm', 'lg'] as const) button(size, async () => { s.size = size; await s.updateComplete; log(`${size}: text ${getComputedStyle(s).fontSize}`); });",
  },
);
