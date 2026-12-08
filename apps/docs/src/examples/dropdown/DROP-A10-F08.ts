import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A10-F08',
  'Typed API and events',
  'The select detail is typed.',
  {
    setup: ({ drop, log }) => {
      drop.addEventListener('war-select', (event) => {
        const { value, path } = (
          event as CustomEvent<{ value: string; path: string[] }>
        ).detail;
        log(
          `WarDropdownSelectDetail value: ${typeof value}, path: ${path.join(' > ')}`,
        );
      });
    },
    code: "drop.addEventListener('war-select', (event) => {\n  const { value, path } = (event as CustomEvent<{ value: string; path: string[] }>).detail;\n  log(`WarDropdownSelectDetail value: ${typeof value}, path: ${path.join(' > ')}`);\n});",
  },
);
