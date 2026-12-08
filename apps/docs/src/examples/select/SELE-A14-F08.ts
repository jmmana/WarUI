import { selectDemo, many } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A14-F08',
  'Programmatic scrolling and scroll-to-selected',
  'Opening scrolls to the selection; a button jumps elsewhere.',
  {
    attributes: [['virtual', true]],
    options: many,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: {
      'Select row 5000': (el) => el.setValue('Row 5000'),
      'Jump to row 9000': (el) => {
        el.show();
        setTimeout(() => (el.scrollToValue as (v: string) => void)('Row 9000'));
      },
    },
  },
);
