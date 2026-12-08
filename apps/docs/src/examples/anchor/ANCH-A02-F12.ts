import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A02-F12',
  'Active state events',
  'war-active-change reports the active section.',
  {
    setup: ({ d, log }) => {
      d.addEventListener('war-active-change', (event) =>
        log(
          `active: ${(event as CustomEvent<{ value: string }>).detail.value}`,
        ),
      );
    },
    code: "d.addEventListener('war-active-change', (event) => log(`active: ${(event as CustomEvent<{ value: string }>).detail.value}`));",
  },
);
