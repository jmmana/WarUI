import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A19-F23',
  'Reduced Motion for Sheet Transitions',
  'The sheet fades in; with prefers-reduced-motion set the animation is removed.',
  {
    attributes: [
      ['mobile-mode', 'sheet'],
      ['mobile-breakpoint', '4000'],
    ],
    options: plain,
    actions: { Open: (e) => e.show() },
    state: (el) => {
      const panel = el.shadowRoot?.querySelector('[part=panel]');
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      return `reduced motion: ${reduced} | panel animation: ${panel ? getComputedStyle(panel).animationName : 'closed'}`;
    },
  },
);
