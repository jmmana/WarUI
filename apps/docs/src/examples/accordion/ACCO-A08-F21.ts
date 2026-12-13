import { WarTheme } from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A08-F21',
  title: 'Design token export for designers',
  expected:
    'The export reflects the resolved values including custom registered themes, as DTCG JSON or a CSS snippet. Everything runs client-side.',
  controls: [
    choice('theme', 'Theme', 'light', ['light', 'dark', 'high-contrast']),
    choice('format', 'Format', 'dtcg', ['dtcg', 'css']),
    check('overridden', 'Only overridden tokens'),
  ],
  markup: () => '',
  setup(accordion, values, log) {
    accordion.items = [
      { id: 'tokens', header: 'Token export', content: 'See output below.' },
    ];
    log(
      WarTheme.export(
        String(values.theme),
        values.format === 'css' ? 'css' : 'dtcg',
        {
          overriddenOnly: Boolean(values.overridden),
        },
      ).slice(0, 600),
    );
  },
});
