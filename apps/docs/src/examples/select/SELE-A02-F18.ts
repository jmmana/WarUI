import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A02-F18',
  'Cancelable before-change event',
  'The change is vetoed when it would include Garlic.',
  {
    attributes: [multi],
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    setup: (el) =>
      el.addEventListener('war-before-change', (event) => {
        if (
          (event as CustomEvent<{ value: string[] }>).detail.value.includes(
            'Garlic',
          )
        )
          event.preventDefault();
      }),
  },
);
