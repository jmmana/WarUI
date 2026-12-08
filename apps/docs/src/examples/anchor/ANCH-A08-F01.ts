import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A08-F01',
  'Plain JavaScript usage',
  'A tag, properties and addEventListener are all it takes.',
  {
    setup: ({ d, log }) => {
      d.addEventListener('war-change', (event) =>
        log(
          `plain listener: ${(event as CustomEvent<{ value: string }>).detail.value}`,
        ),
      );
    },
    code: "d.addEventListener('war-change', (event) => log(`plain listener: ${(event as CustomEvent<{ value: string }>).detail.value}`));",
  },
);
