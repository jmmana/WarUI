import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A08-F08',
  'Typed API and events',
  'The element, its entries and event details are typed.',
  {
    setup: ({ d, log }) => {
      const entry: import('@warlockcode/warui').WarDropdownButtonItem = {
        id: 'typed',
        label: 'Typed entry',
        count: 2,
      };
      d.items = [entry];
      d.addEventListener('war-select', (event) => {
        const detail = (
          event as CustomEvent<
            import('@warlockcode/warui').WarDropdownSelectDetail
          >
        ).detail;
        log(`${detail.item.label}: ${detail.value}`);
      });
    },
    code: "const entry: import('@warlockcode/warui').WarDropdownButtonItem = { id: 'typed', label: 'Typed entry', count: 2 };\nd.items = [entry];\nd.addEventListener('war-select', (event) => {\n  const detail = (event as CustomEvent<import('@warlockcode/warui').WarDropdownSelectDetail>).detail;\n  log(`${detail.item.label}: ${detail.value}`);\n});",
  },
);
