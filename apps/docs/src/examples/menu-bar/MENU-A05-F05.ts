import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
  'MENU-A05-F05',
  'Sticky and scroll-aware bar',
  'Scroll the page down to hide the bar and up to show it.',
  {
    attributes: [
      ['sticky', true],
      ['hide-on-scroll', true],
    ],
    setup: ({ stage, el }) => {
      stage.append(el('div', 'Scroll the page', { style: 'block-size:120vh' }));
    },
    code: "stage.append(el('div', 'Scroll the page', { style: 'block-size:120vh' }));",
  },
);
