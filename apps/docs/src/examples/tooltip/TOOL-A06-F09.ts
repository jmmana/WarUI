import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { check, demo } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A06-F09',
    title: 'Print and static hints',
    description:
      'Supply a text list that still works when scripts are unavailable.',
    expectedBehavior:
      'Preview the static hints or open the browser print preview. The floating tooltip is hidden in print, and the static list appears when enabled.',
    controls: [
      check('static', 'Include static hints', true),
      check('preview', 'Show a text preview'),
    ],
    render(target, values) {
      const { doc, stage, button, tip } = demo(target);
      const tooltip = tip(button('Delivery options'), {
        print: values.static === true ? 'static' : 'hide',
        content: 'See the available delivery methods.',
        open: true,
      });
      const list = doc.createElement('ul');
      list.slot = 'print';
      for (const text of [
        'Delivery: choose pickup or shipping.',
        'Shipping: enter a delivery address.',
      ]) {
        const item = doc.createElement('li');
        item.textContent = text;
        list.append(item);
      }
      tooltip.append(list);
      if (values.preview === true && values.static === true)
        stage.append(list.cloneNode(true));
    },
  },
  '<button type="button">Delivery options</button><ul slot="print"><li>Delivery: choose pickup or shipping.</li></ul>',
  [
    ['print', 'static'],
    ['content', 'See the available delivery methods.'],
  ],
);
