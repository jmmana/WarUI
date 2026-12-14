import {
  colorpickerExample,
  textControl,
} from '../../lib/color-picker-example.js';
import { choice } from '../../lib/element-example.js';

const hx = (digits: string) => `#${digits}`;

export default colorpickerExample({
  id: 'COLO-A04-F16',
  title: 'Token value output mode',
  expected:
    'In reference mode the tokenChange event carries the reference string, in both mode it carries the resolved color and the token name. A matching reference value selects the token swatch, and editing the color by hand drops the link and logs token null.',
  controls: [
    choice('output', 'tokenOutput', 'reference', [
      'resolved',
      'reference',
      'both',
    ]),
    textControl('format', 'tokenReferenceFormat', 'var({name})'),
  ],
  setup(e, v, log, button) {
    e.panels = ['swatches'];
    e.swatches = [];
    e.swatchColumns = 4;
    e.style.setProperty('--brand-main', hx('336699'));
    e.style.setProperty('--brand-alt', 'var(--brand-main)');
    e.palettes = [
      { id: 'brand', name: 'Brand', tokens: ['--brand-main', '--brand-alt'] },
    ];
    e.tokenOutput = v.output as typeof e.tokenOutput;
    e.tokenReferenceFormat = String(v.format);
    e.addEventListener('tokenChange', (event) =>
      log(`tokenChange ${JSON.stringify((event as CustomEvent).detail)}`),
    );
  },
});
