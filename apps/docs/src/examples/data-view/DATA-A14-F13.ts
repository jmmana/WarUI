import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';
import { getLocatorCode, REPLAY_SCENARIOS } from '../../lib/data-view-replay.js';

export default dataviewExample({
  id: 'DATA-A14-F13',
  title: 'Playwright page object',
  expected:
    'createDataViewLocator from @warlockcode/warui/testing drives a list from a Playwright test. Stepping the replay drives this list through the same actions; clicking an element shows its locator. Tested with @playwright/test 1.65.1 in Chromium, Firefox and WebKit.',
  controls: [
    choice(
      'scenario',
      'Scenario',
      'sort and select',
      Object.keys(REPLAY_SCENARIOS),
    ),
  ],
  attributes: () => [
    ['test-ids', 'on'],
    ['searchable', true],
    ['selection-mode', 'checkbox'],
  ],
  setup(element, values, log, button) {
    const steps = REPLAY_SCENARIOS[String(values.scenario)]!;
    const list = element.ownerDocument.createElement('ol');
    list.append(
      ...steps.map((step) => {
        const item = element.ownerDocument.createElement('li');
        item.textContent = step.code;
        return item;
      }),
    );
    element.before(list);
    element.keyField = 'id';
    element.fieldMap = { title: 'name' };
    element.data = [
      { id: 1, name: 'Fig', price: 1 },
      { id: 2, name: 'Apple', price: 2 },
      { id: 3, name: 'Pear', price: 3 },
    ];
    let next = 0;
    button('Next step', () => {
      const step = steps[next];
      if (!step) return;
      list.children[next]!.setAttribute('aria-current', 'step');
      list.children[next - 1]?.removeAttribute('aria-current');
      next += 1;
      void step.run(element);
      log(step.code);
    });
    element.addEventListener('click', (event) => {
      const target = event
        .composedPath()
        .find(
          (node): node is Element =>
            node instanceof Element && node.hasAttribute('data-testid'),
        );
      if (target) log(getLocatorCode(target.getAttribute('data-testid')!));
    });
  },
});
