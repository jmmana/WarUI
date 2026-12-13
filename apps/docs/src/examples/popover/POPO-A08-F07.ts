import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A08-F07',
  'Brand theming kit',
  'A brand colour and radius build a full popover theme; every contrast pair is checked and plain tokens are returned.',
  {
    attributes: [
      ['brand', '{"color":"#1e3a8a","radius":"12px"}'],
      ['content', 'Branded popover'],
    ],
    setup: ({ pop, stage, el, button, log }) => {
      const colour = el('input', '', {
        type: 'color',
        value: '#1e3a8a',
        'aria-label': 'Brand colour',
      }) as HTMLInputElement;
      const radius = el('input', '', {
        type: 'range',
        min: '0',
        max: '24',
        value: '12',
        'aria-label': 'Radius',
      }) as HTMLInputElement;
      const report = () => {
        const r = pop.brandReport;
        log(
          r?.error
            ? `Invalid brand: ${r.error}`
            : (r?.contrast ?? [])
                .map(
                  (c) => `${c.pass ? 'pass' : 'FAIL'} ${c.name} ${c.ratio}:1`,
                )
                .join('\n'),
        );
      };
      const apply = () => {
        pop.brand = JSON.stringify({
          color: colour.value,
          radius: `${radius.value}px`,
        });
        report();
      };
      colour.addEventListener('input', apply);
      radius.addEventListener('input', apply);
      stage.append(colour, radius);
      report();
    },
    code: "pop.brand = JSON.stringify({ color: '#1e3a8a', radius: '12px' });\\nconsole.log(pop.brandReport.contrast);\\nconsole.log(pop.brandTokensCss); // plain tokens to paste",
  },
);
