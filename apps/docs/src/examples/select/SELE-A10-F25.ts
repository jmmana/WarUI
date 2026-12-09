import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A10-F25',
  'Small-viewport presentation',
  'Below mobile-breakpoint the panel becomes a bottom sheet instead of a dropdown.',
  {
    attributes: [
      ['mobile-mode', 'sheet'],
      ['mobile-breakpoint', '4000'],
    ],
    options: plain,
    actions: { Open: (e) => e.show() },
    state: (el) =>
      `presentation: ${el.shadowRoot?.querySelector('[part=panel]')?.getAttribute('data-mode') ?? 'closed'}`,
  },
);
