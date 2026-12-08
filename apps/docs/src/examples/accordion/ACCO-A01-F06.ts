import { check, choice } from '../../lib/element-example.js';
import { accordionExample, item } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A01-F06',
  title: 'Panel footer',
  expected:
    'The footer sits at the bottom of the open panel; items without one render no divider.',
  controls: [
    choice('align', 'footer-align', 'end', [
      'start',
      'center',
      'end',
      'space-between',
    ]),
    check('divider', 'show-footer-divider', true),
  ],
  markup: (v) =>
    item(
      'draft',
      'Draft',
      ` expanded footer-align="${v.align}"${v.divider ? ' show-footer-divider' : ''}`,
      '<button slot="footer">Save</button><button slot="footer">Discard</button>',
    ) + item('sent', 'Sent'),
});
