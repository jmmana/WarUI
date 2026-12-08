import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A17-F09',
  'Part-Based Styling Hooks',
  'A page stylesheet reaches the trigger through ::part.',
  {
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    setup: (el, target) => {
      el.classList.add('fancy');
      const style = el.ownerDocument.createElement('style');
      style.textContent =
        'war-select.fancy::part(trigger) { border-style: dashed; border-width: 2px; }';
      target.prepend(style);
    },
  },
);
