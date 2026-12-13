import { migrateCollapse, type WarAccordionMigrationScenario } from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A13-F16',
  title: 'Migration guide: class-based collapse and accordion',
  expected:
    'Both sides reflect the chosen scenario. The mapping table and the markup diff show how each legacy construct translates.',
  controls: [
    choice('scenario', 'scenario', 'single', ['single', 'multiple', 'initial']),
    check('mapping', 'show mapping table', true),
    check('diff', 'show diff', false),
  ],
  markup: () => '',
  setup(accordion, values, log) {
    const m = migrateCollapse(values.scenario as WarAccordionMigrationScenario);
    accordion.expandMode = values.scenario === 'multiple' ? 'multiple' : 'single';
    accordion.items = ['Shipping', 'Returns', 'Warranty'].map((header) => ({
      value: header.toLowerCase(),
      header,
      content: `${header} details`,
    }));
    if (values.scenario === 'initial') accordion.defaultValue = 'shipping';
    const parts = [m.warui];
    if (values.mapping) parts.push(...m.mapping.map((r) => `${r.from}  =>  ${r.to}`));
    if (values.diff) parts.push(...m.diff);
    log(parts.join('\n'));
  },
});
