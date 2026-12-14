import { check } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A02-F20',
  title: 'Nested state ownership',
  expected:
    'Bulk operations affect only this level unless deep is enabled. Deep links reveal ancestors.',
  controls: [
    check('deep', 'Deep bulk operations', false),
    check('close', 'Close children on collapse', false),
  ],
  attributes: (v) => [
    ['expand-mode', 'multiple'],
    ['hash-linking', true],
    ...(v.close ? [['close-children-on-collapse', true] as const] : []),
  ],
  markup: () =>
    Array.from(
      { length: 3 },
      (_, group) =>
        `<war-accordion-item value="group${group}" header="Resource ${group}"><war-accordion-list slot="panel" expand-mode="multiple">${Array.from({ length: 4 }, (_, index) => `<war-accordion-item value="param${index}" header="Parameter ${index}" content="Parameter details"></war-accordion-item>`).join('')}</war-accordion-list></war-accordion-item>`,
    ).join(''),
  setup: (accordion, v, log, button) => {
    button('Expand all', () => {
      void accordion.expandAll({ deep: !!v.deep });
    });
    button('Collapse all', () => {
      void accordion.collapseAll({ deep: !!v.deep });
    });
    button('Deep link', () => {
      location.hash = 'group1/param2';
      log('Linked to resource 1, parameter 2');
    });
  },
});
