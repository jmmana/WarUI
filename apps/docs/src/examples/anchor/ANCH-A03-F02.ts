import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A03-F02',
  'Scroll offset for fixed headers',
  'A fixed header does not cover the section: its height is subtracted.',
  {
    setup: ({ d, button, el }) => {
      const header = el('div', 'Sticky header', {
        'data-header': (d.container as HTMLElement).dataset.article!,
        style:
          'position:sticky;top:0;block-size:3rem;background:var(--war-color-primary-container);color:var(--war-color-on-primary-container)',
      });
      (d.container as HTMLElement).prepend(header);
      d.offsetFrom = `[data-header="${header.dataset.header}"]`;
      button('Go to Usage', () => d.scrollTo('usage'));
      button('Plus 24px', () => {
        d.scrollOffset = 24;
        d.scrollTo('usage');
      });
    },
    code: "const header = el('div', 'Sticky header', { 'data-header': (d.container as HTMLElement).dataset.article!, style: 'position:sticky;top:0;block-size:3rem;background:var(--war-color-primary-container);color:var(--war-color-on-primary-container)' });\n(d.container as HTMLElement).prepend(header);\nd.offsetFrom = `[data-header=\"${header.dataset.header}\"]`;\nbutton('Go to Usage', () => d.scrollTo('usage'));\nbutton('Plus 24px', () => { d.scrollOffset = 24; d.scrollTo('usage'); });",
  },
);
