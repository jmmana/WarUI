import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A01-F02',
  'Automatic discovery from headings',
  'auto-discover builds the list from the headings and keeps it up to date.',
  {
    setup: ({ d, button, el }) => {
      d.items = undefined;
      d.autoDiscover = true;
      d.selector = 'h2, h3';
      button('Add a subheading', () => {
        d.container &&
          (d.container as HTMLElement)
            .querySelector('h2')!
            .after(el('h3', 'Added subsection'));
      });
    },
    code: "d.items = undefined;\nd.autoDiscover = true;\nd.selector = 'h2, h3';\nbutton('Add a subheading', () => { d.container && (d.container as HTMLElement).querySelector('h2')!.after(el('h3', 'Added subsection')); });",
  },
);
