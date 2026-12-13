import { colorpickerExample } from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

const hx = (digits: string) => `#${digits}`;

export default colorpickerExample({
  id: 'COLO-A04-F15',
  title: 'Design-token palettes',
  expected:
    'Token names become swatch labels and ids. CSS custom properties resolve against the scope element, var() chains included, and tokens that are not colors are skipped. Changing a variable keeps the selection by token name, and tokensResolved logs the resolved map.',
  controls: [
    choice('source', 'tokenSource', 'cssVariables', ['object', 'cssVariables']),
  ],
  setup(e, v, log, button) {
    e.panels = ['swatches'];
    e.swatches = [];
    e.swatchColumns = 4;
    e.style.setProperty('--brand-main', hx('336699'));
    e.style.setProperty('--brand-alt', 'var(--brand-main)');
    e.tokenSource = v.source as typeof e.tokenSource;
    e.tokenPrefix = '--brand-';
    e.palettes = [
      {
        id: 'brand',
        name: 'Brand',
        tokens:
          v.source === 'object'
            ? { main: hx('336699'), alt: hx('3a7') }
            : ['--brand-main', '--brand-alt'],
      },
    ];
    e.addEventListener('tokensResolved', (event) =>
      log(`tokensResolved ${JSON.stringify((event as CustomEvent).detail)}`),
    );
    button('Change --brand-main', () => {
      e.style.setProperty('--brand-main', hx('993366'));
      e.requestUpdate();
    });
  },
});
