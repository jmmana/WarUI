import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A03-F09',
  'Scroll and resize behaviour',
  'While the page scrolls the menu follows its button, or closes.',
  {
    setup: ({ d, stage, button, el }) => {
      button('Follow scroll', () => {
        d.closeOnScroll = false;
        d.followScroll = true;
        void d.show();
      });
      button('Close on scroll', () => {
        d.closeOnScroll = true;
        void d.show();
      });
      stage.append(
        el('div', 'scroll the page with the menu open', {
          style: 'block-size:60rem;inline-size:100%',
        }),
      );
    },
    code: "button('Follow scroll', () => { d.closeOnScroll = false; d.followScroll = true; void d.show(); });\nbutton('Close on scroll', () => { d.closeOnScroll = true; void d.show(); });\nstage.append(el('div', 'scroll the page with the menu open', { style: 'block-size:60rem;inline-size:100%' }));",
  },
);
