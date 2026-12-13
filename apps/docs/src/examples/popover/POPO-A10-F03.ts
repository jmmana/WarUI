import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A10-F03',
  'Angular integration',
  '[(open)] and ngModel style binding: a form control follows the picker value and the popover state.',
  {
    attributes: [
      ['picker', 'text'],
      ['name', 'note'],
      ['content', 'Angular popover'],
    ],
    setup: ({ pop, stage, el, button, log }) => {
      const out = el('output');
      stage.append(out);
      const report = () => {
        out.textContent = `control.value = ${JSON.stringify(pop.value)}, open = ${pop.open}`;
      };
      pop.addEventListener('war-change', report);
      pop.addEventListener('war-open-change', report);
      button('control.setValue("hi")', () => {
        pop.value = 'hi';
        void pop.updateComplete.then(report);
      });
      report();
    },
    code: "pop.addEventListener('war-change', (e) => control.setValue(e.detail.value)); // ngModelChange\\ncontrol.valueChanges.subscribe((v) => (pop.value = v));",
  },
);
