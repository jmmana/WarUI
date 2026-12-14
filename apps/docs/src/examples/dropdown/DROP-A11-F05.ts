import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A11-F05',
  'Position calculation cost',
  'Positioning time is measured, tracking stops when the panel closes and no listeners stay behind.',
  {
    attributes: [['duration', '0']],
    setup: ({ drop, stage, el, button, log }) => {
      const scroller = el('div');
      scroller.style.cssText = 'block-size:6rem;overflow:auto;inline-size:100%';
      const filler = el('div');
      filler.style.blockSize = '40rem';
      scroller.append(filler);
      stage.append(scroller);
      const report = (label: string) => {
        const d = drop.diagnostics();
        log(
          `${label}: position ${d.positionMs.toFixed(1)} ms, listeners ${d.listeners}`,
        );
      };
      drop.addEventListener('war-after-open', () => report('open'));
      drop.addEventListener('war-after-close', () => report('closed'));
      button('scroll the page while open', () => {
        scroller.scrollTop += 80;
        void drop.reposition().then(() => report('after scroll'));
      });
    },
    code: "drop.addEventListener('war-after-close', () => console.log(drop.diagnostics().listeners)); // 0: tracking stopped",
  },
);
