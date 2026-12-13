import { accordionLibraryMapping, type WarAccordionLibraryPattern } from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A13-F17',
  title: 'Migration guide: headless and material-style libraries',
  expected:
    'The mapping updates for the chosen source pattern and for controlled or uncontrolled usage.',
  controls: [
    choice('source', 'source pattern', 'headless', ['headless', 'material']),
    check('controlled', 'controlled', false),
  ],
  markup: () => '',
  setup(accordion, values, log) {
    accordion.items = ['Shipping', 'Returns'].map((header) => ({
      value: header.toLowerCase(),
      header,
      content: `${header} details`,
    }));
    log(
      accordionLibraryMapping(values.source as WarAccordionLibraryPattern, Boolean(values.controlled))
        .map((r) => `${r.from}  =>  ${r.to}${r.note ? `  (${r.note})` : ''}`)
        .join('\n'),
    );
  },
});
