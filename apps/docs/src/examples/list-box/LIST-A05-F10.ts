import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A05-F10',
  'Events and API',
  'Select, activate and scroll each raise an event.',
  {
    attributes: [
      ['label', 'Events'],
      ['visible-rows', '3'],
    ],
    setup: ({ s, log }) => {
      for (const type of ['war-select', 'war-list-scroll'])
        s.addEventListener(type, (event) =>
          log(`${type} ${JSON.stringify((event as CustomEvent).detail)}`),
        );
    },
    code: "for (const type of ['war-select', 'war-list-scroll']) s.addEventListener(type, (event) => log(`${type} ${JSON.stringify((event as CustomEvent).detail)}`));",
  },
);
