import { createAccordionCore, type WarAccordionCore } from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A11-F01',
  title: 'Framework-agnostic core state engine',
  expected:
    'Each core method call updates the JSON state inspector and appends a subscription log entry. Toggling a disabled item changes nothing and logs nothing.',
  controls: [
    choice('mode', 'mode', 'single', ['single', 'multiple']),
    check('collapsible', 'collapsible', true),
    choice('disabled', 'disable item', 'none', [
      'none',
      'shipping',
      'billing',
      'review',
    ]),
  ],
  markup: () => '',
  setup(accordion, values, log, button) {
    const ids = ['shipping', 'billing', 'review'];
    const core: WarAccordionCore = createAccordionCore({
      mode: values.mode === 'multiple' ? 'multiple' : 'single',
      collapsible: Boolean(values.collapsible),
      defaultValue: values.mode === 'multiple' ? ['shipping'] : 'shipping',
      disabledItems:
        values.disabled === 'none' ? [] : [String(values.disabled)],
    });
    for (const id of ids) core.registerItem(id);
    const lines: string[] = [];
    const paint = () =>
      log(`${lines.slice(-6).join('\n')}\n${JSON.stringify(core.getState())}`);
    core.subscribe((change) => {
      lines.push(`change ${change.itemId} (${change.source})`);
    });
    accordion.items = ids.map((value) => ({
      value,
      header: value,
      content: `${value} step`,
    }));
    for (const id of ids)
      for (const action of ['toggle', 'expand', 'collapse'] as const)
        button(`${action} ${id}`, () => {
          core[action](id, 'user');
          paint();
        });
    paint();
  },
});
