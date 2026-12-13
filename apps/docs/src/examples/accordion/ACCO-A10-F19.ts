import { accordionExample } from '../../lib/accordion-example.js';
import { check } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A10-F19',
  title: 'Re-entrancy and ordering guarantees',
  expected:
    'Steps open one after another and the log shows complete, non-interleaved lifecycles. Calling close() inside beforeExpand is queued and runs after the expand completes.',
  controls: [
    check('chain', 'Chain: open next in afterExpand', true),
    check('close', 'Call close() inside beforeExpand'),
  ],
  markup: () => '',
  setup(accordion, values, log, button) {
    const steps = ['step-1', 'step-2', 'step-3', 'step-4', 'step-5'];
    accordion.items = steps.map((value, i) => ({
      value,
      header: `Step ${i + 1}`,
      content: 'Do this, then continue.',
    }));
    const lines: string[] = [];
    const write = (line: string) => {
      lines.push(line);
      log(lines.slice(-12).join('\n'));
    };
    accordion.on('before-expand', (event) => {
      write(`before ${event.detail.value}`);
      if (values.close)
        write(`close() -> ${accordion.close(event.detail.value).status}`);
    });
    accordion.on('item-expand', (event) => {
      write(`after ${event.detail.value}`);
      const next = steps[steps.indexOf(event.detail.value) + 1];
      if (values.chain && next)
        write(`open(${next}) -> ${accordion.open(next).status}`);
    });
    accordion.on('error', (event) => write(`error ${event.detail.code}`));
    button('Start', () => {
      lines.length = 0;
      accordion.open('step-1');
    });
  },
});
