import { waitForAccordionIdle } from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { check } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A12-F08',
  title: 'Animation test mode and transition awaiting',
  expected:
    'With animation on and no await, the script reports a premature click. With waitForAccordionIdle or testMode on, it passes. Expand and collapse end events fire in every mode.',
  controls: [
    check('testMode', 'testMode', false),
    {
      name: 'duration',
      label: 'duration (ms)',
      type: 'number',
      default: 600,
      min: 0,
      max: 1500,
    },
  ],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.testMode = Boolean(values.testMode);
    accordion.duration = Number(values.duration);
    accordion.items = [
      { value: 'a', header: 'Section', content: 'Inner button below' },
    ];
    const lines: string[] = [];
    const write = (line: string) => {
      lines.push(line);
      log(lines.slice(-8).join('\n'));
    };
    accordion.on('expand-end', () => write('expand-end'));
    accordion.on('collapse-end', () => write('collapse-end'));
    const run = async (wait: boolean) => {
      accordion.open('a');
      if (wait) await waitForAccordionIdle(accordion);
      const item = accordion.getItems()[0];
      write(
        item?.hasAttribute('data-animating')
          ? 'premature click: still animating'
          : 'click inner button: ok',
      );
    };
    button('Run (no await)', () => void run(false));
    button('Run (waitForAccordionIdle)', () => void run(true));
  },
});
