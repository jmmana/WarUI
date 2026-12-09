import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A23-F17',
  'Scroll to an option',
  'Jump to any row.',
  {
    options: numbered,
    actions: {
      'go to 45': (el) => {
        el.show();
        setTimeout(() =>
          (el.scrollToValue as (...a: unknown[]) => unknown).call(
            el,
            'Item 45',
            { align: 'center' },
          ),
        );
      },
    },
  },
);
