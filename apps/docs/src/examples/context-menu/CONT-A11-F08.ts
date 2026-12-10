import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A11-F08',
  'Batched positioning without layout thrashing',
  'Resize and scroll updates run in at most one calculation per frame and stop when the menu closes.',
  {
    attributes: [],
    setup: ({ menu, area, stage, el, button, log }) => {
      const scroller = el('div');
      scroller.style.cssText =
        'block-size:6rem;overflow:auto;inline-size:20rem;border:1px solid';
      const filler = el('div', 'Scroll me');
      filler.style.blockSize = '30rem';
      scroller.append(filler);
      stage.append(scroller);
      let errors = 0;
      window.addEventListener('error', (e) => {
        if (/ResizeObserver loop/.test(e.message)) errors += 1;
      });
      const report = (label: string) =>
        log(
          `${label}: frames ${menu.diagnostics().frames}, listeners ${menu.diagnostics().listeners}, ResizeObserver loop errors ${errors}`,
        );
      button('open', () => void menu.openAt(100, 200));
      button('scroll and resize x20', () => {
        for (let i = 0; i < 20; i++) {
          scroller.scrollTop += 5;
          window.dispatchEvent(new Event('resize'));
        }
        requestAnimationFrame(() => report('after burst'));
      });
      menu.addEventListener('war-after-close', () => report('closed'));
      void area;
    },
    code: 'menu.diagnostics().frames; // position calculations, at most one per animation frame\\nmenu.closeOnScroll = true; // or close instead of following',
  },
);
