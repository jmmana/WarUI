import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';
import { HARNESS_SAMPLES } from '../../lib/data-view-harness-samples.js';

export default dataviewExample({
  id: 'DATA-A14-F12',
  title: 'Unit test harness',
  expected:
    'createDataViewHarness from @warlockcode/warui/testing runs the sample test against the live list; with a bug injected the test fails and names the harness query. Compatibility: Vitest with happy-dom, tested. Jest and jsdom, not tested.',
  openCriteria: [
    {
      index: 1,
      reason:
        'Only Vitest with happy-dom is tested; Jest and jsdom are not tested.',
    },
  ],
  controls: [
    choice('sample', 'Sample test', 'sorting', Object.keys(HARNESS_SAMPLES)),
    check('bug', 'Break the component (inject bug)'),
  ],
  attributes: () => [
    ['searchable', true],
    ['selection-mode', 'checkbox'],
  ],
  setup(element, values, log, button) {
    const sample = HARNESS_SAMPLES[String(values.sample)]!;
    const code = element.ownerDocument.createElement('pre');
    code.textContent = sample.code;
    element.before(code);
    element.keyField = 'id';
    element.fieldMap = { title: 'name' };
    const data = () => [
      { id: 1, name: 'Fig', price: 1 },
      { id: 2, name: 'Apple', price: 2 },
      { id: 3, name: 'Pear', price: 3 },
    ];
    element.data = data();
    if (values.bug) {
      // The broken list: it ignores sorting, searching, selecting and edits.
      element.setSort = () => {};
      element.setSearch = () => {};
      element.selectItem = () => {};
      element.setItemField = () => {};
      element.selectionMode = 'none';
    }
    button('Run test', () => {
      log('Running');
      element.data = data();
      void import('@warlockcode/warui/testing')
        .then(async ({ createDataViewHarness }) => {
          await sample.run(await createDataViewHarness(element), element);
          log('Passed');
        })
        .catch((error: Error) => log(`Failed. ${error.message}`));
    });
  },
});
