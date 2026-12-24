import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';
import { CYPRESS_SPECS } from '../../lib/data-view-cypress-samples.js';
import { createStandInCypress } from '../../lib/data-view-cypress-stand-in.js';

export default dataviewExample({
  id: 'DATA-A14-F14',
  title: 'Cypress commands',
  expected:
    'createDataViewCommands from @warlockcode/warui/testing adds cy.dataViewRow, dataViewCell, dataViewRowByName, dataViewSortBy, dataViewFilter, dataViewSelectRows, dataViewScrollToRow and dataViewWaitForSettled. Each matches the Playwright page object: row, cell, getByRole, sortBy, filter, selectRows, scrollToRow and waitForSettled. Here a stand-in for cy runs them against the live list.',
  openCriteria: [
    {
      index: 2,
      reason:
        'The commands wait for the settled signal, but they were only run with a stand-in for cy, never in Cypress.',
    },
    {
      index: 3,
      reason:
        'Cypress is not a dependency of the project, so no spec runs in it.',
    },
  ],
  controls: [
    // Written out, not read from CYPRESS_SPECS: the built site groups the
    // examples in one chunk, which runs before the chunk of a module only this
    // page imports, so its values are not there yet while the module loads.
    choice('spec', 'Spec', 'sort and select', ['sort and select', 'filter']),
    check('prefix', 'Second list with its own prefix'),
  ],
  attributes: (values) => [
    ['searchable', true],
    ['selection-mode', 'checkbox'],
    ['test-ids', 'on'],
    ['test-id-prefix', values.prefix ? 'second' : 'wdv'],
  ],
  setup(element, values, log, button) {
    const doc = element.ownerDocument;
    element.keyField = 'id';
    element.fieldMap = { title: 'name' };
    element.data = [
      { id: 1, name: 'Fig', price: 1 },
      { id: 2, name: 'Apple', price: 2 },
      { id: 3, name: 'Pear', price: 3 },
    ];
    const steps = CYPRESS_SPECS[String(values.spec)]!;
    const list = doc.createElement('ol');
    list.setAttribute('aria-label', 'Command log');
    element.before(list);
    let next = 0;
    button('Run next step', () => {
      const step = steps[next];
      if (!step) return;
      next += 1;
      const item = doc.createElement('li');
      item.tabIndex = 0;
      item.textContent = step.code;
      list.append(item);
      void import('@warlockcode/warui/testing').then(
        async ({ createDataViewCommands }) => {
          // The list is looked up where the example drew it.
          const runner = createStandInCypress(element.parentElement!);
          createDataViewCommands(runner);
          const options = { prefix: values.prefix ? 'second' : 'wdv' };
          const found = await runner.run(
            step.command,
            ...step.parameters,
            options,
          );
          item.textContent = `${step.code} (done)`;
          log(found.trim());
        },
      );
    });
  },
});
