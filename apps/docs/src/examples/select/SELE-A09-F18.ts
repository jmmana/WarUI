import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A09-F18',
  'Dropdown Footer Template with Create Action',
  'A footer button adds a new option without closing the list.',
  {
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    setup: (el) => {
      const add = el.ownerDocument.createElement('button');
      add.type = 'button';
      add.slot = 'footer';
      add.textContent = 'Add sage';
      add.onclick = () =>
        (el.options = [...new Set([...(el.options as string[]), 'Sage'])]);
      el.append(add);
    },
  },
);
