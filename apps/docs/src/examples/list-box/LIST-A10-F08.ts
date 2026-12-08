import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A10-F08',
  'Typed API and events',
  'war-change carries a typed WarListBoxChangeDetail.',
  {
    setup: ({ s, log, button }) => {
      s.addEventListener('war-change', (event) => {
        const { value, items, source } = (
          event as CustomEvent<
            import('@warlockcode/warui').WarListBoxChangeDetail
          >
        ).detail;
        log(
          `value ${value.join()} items ${items.map((i) => i.text).join()} source ${source}`,
        );
      });
      button('select("pear")', () => s.select('pear'));
    },
    code: "s.addEventListener('war-change', (event) => {\n  const { value, items, source } = (event as CustomEvent<import('@warlockcode/warui').WarListBoxChangeDetail>).detail;\n  log(`value ${value.join()} items ${items.map((i) => i.text).join()} source ${source}`);\n});\nbutton('select(\"pear\")', () => s.select('pear'));",
  },
);
