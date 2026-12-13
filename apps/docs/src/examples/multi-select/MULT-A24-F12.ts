import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A24-F12',
  'Prototype pollution and hostile object key safety',
  'applyConfig never writes __proto__, constructor or prototype.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
    },
    actions: [
      [
        'Hostile config',
        (f) => {
          const dropped = f.applyConfig(
            JSON.parse('{"__proto__":{"polluted":true},"constructor":1}'),
          );
          return {
            dropped,
            clean: ({} as { polluted?: boolean }).polluted === undefined,
          };
        },
      ],
    ],
  },
);
