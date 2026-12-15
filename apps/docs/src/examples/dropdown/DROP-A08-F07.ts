import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A08-F07',
  'Brand theming kit',
  'A brand colour and radius build a full dropdown theme; every contrast pair is checked and plain tokens are returned.',
  {
    attributes: [['brand', '{"color":"#1e3a8a","radius":"12px"}']],
    setup: ({ drop, stage, el, log }) => {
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
      const report = async () => {
        const result = await drop.getBrandReport();
        log(
          result?.error
            ? `Invalid brand: ${result.error}`
            : (result?.contrast ?? [])
                .map(
                  (r) => `${r.pass ? 'pass' : 'FAIL'} ${r.name} ${r.ratio}:1`,
                )
                .join('\n'),
        );
      };
      const apply = () => {
        drop.brand = JSON.stringify({
          color: colour.value,
          radius: `${radius.value}px`,
        });
        void drop.updateComplete.then(report);
      };
      colour.addEventListener('input', apply);
      radius.addEventListener('input', apply);
      stage.append(colour, radius);
      report();
    },
    code: "drop.brand = JSON.stringify({ color: '#1e3a8a', radius: '12px' });\nconsole.log((await drop.getBrandReport()).contrast); // every pair with its ratio\nconsole.log(await drop.getBrandTokensCss()); // plain tokens to paste",
  },
);
