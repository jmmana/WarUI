import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A02-F01',
  'Scroll spy active detection',
  'The link of the section being read is highlighted while you scroll.',
  {
    setup: ({ d, button }) => {
      button('Scroll the article to Usage', () => {
        const box = d.container as HTMLElement;
        box.scrollTop =
          box.querySelector<HTMLElement>('[id="usage"]')!.offsetTop;
      });
    },
    code: "button('Scroll the article to Usage', () => { const box = d.container as HTMLElement; box.scrollTop = box.querySelector<HTMLElement>('[id=\"usage\"]')!.offsetTop; });",
  },
);
