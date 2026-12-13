import { exportAccordionTokens, importAccordionTokens } from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A13-F15',
  title: 'Theme export and typed theme object',
  expected:
    'The export reflects the current tokens in the chosen format and scope. Importing the JSON restores them, and invalid input is rejected with a message.',
  controls: [
    choice('format', 'format', 'css', ['css', 'json', 'ts']),
    choice('scope', 'scope', ':root', [':root', '.brand']),
  ],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.items = [{ value: 'a', header: 'Shipping', content: 'Details' }];
    const tokens = { '--war-accordion-item-radius': '8px', '--war-accordion-duration': '300ms' };
    const out = exportAccordionTokens(tokens, { format: values.format as 'css', scope: String(values.scope) });
    log(out);
    button('Import JSON round trip', () => {
      const json = exportAccordionTokens(tokens, { format: 'json' });
      log(`imported ${JSON.stringify(importAccordionTokens(json))}`);
    });
    button('Import invalid JSON', () => log(JSON.stringify(importAccordionTokens('{"--war-accordion-duration":"fast"}'))));
  },
});
