import {
  createAccordionCore,
  createAccordionHeadless,
} from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A11-F09',
  title: 'Headless hooks and composables with prop getters',
  expected:
    'Rows expand with correct aria-expanded and keyboard support, built only from prop getters. The misuse toggle leaves one trigger without props and the audit names the item.',
  controls: [
    choice('type', 'type', 'multiple', ['single', 'multiple']),
    check('misuse', "Forget to spread getTriggerProps on 'Billing'"),
  ],
  markup: () => '',
  setup(accordion, values, log) {
    const doc = accordion.ownerDocument;
    const core = createAccordionCore({
      mode: values.type === 'single' ? 'single' : 'multiple',
    });
    const headless = createAccordionHeadless(core, { idPrefix: 'rows' });
    const table = doc.createElement('table');
    const body = doc.createElement('tbody');
    table.append(body);
    Object.entries(headless.getRootProps()).forEach(([key, value]) =>
      table.setAttribute(key, String(value)),
    );
    const paint = () => {
      body.replaceChildren();
      for (const id of ['Account', 'Billing', 'Review']) {
        const row = doc.createElement('tr');
        const head = doc.createElement('td');
        const button = doc.createElement('button');
        button.textContent = id;
        if (!(values.misuse && id === 'Billing')) {
          const props = headless.getTriggerProps(id);
          button.id = props.id;
          button.type = 'button';
          button.setAttribute('aria-expanded', String(props['aria-expanded']));
          button.setAttribute('aria-controls', props['aria-controls']);
          button.setAttribute('data-war-trigger', id);
          button.addEventListener('click', (event) => {
            props.onClick(event);
            paint();
          });
          button.addEventListener('keydown', props.onKeyDown);
        }
        core.registerItem(id);
        head.append(button);
        row.append(head);
        const detail = doc.createElement('tr');
        const cell = doc.createElement('td');
        const panel = headless.getPanelProps(id);
        cell.id = panel.id;
        cell.hidden = panel.hidden;
        cell.textContent = `${id} details`;
        detail.append(cell);
        body.append(row, detail);
      }
      log(
        headless.audit(table).length
          ? `Missing trigger props: ${headless.audit(table).join(', ')}`
          : 'All triggers use getTriggerProps().',
      );
    };
    accordion.after(table);
    paint();
  },
});
