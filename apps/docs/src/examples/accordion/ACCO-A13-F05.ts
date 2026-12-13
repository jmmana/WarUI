import {
  accordionBehaviourNotes,
  accordionStateSuite,
  runAccordionSuite,
  verifyBehaviourNotes,
} from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { check } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A13-F05',
  title: 'Expected-behaviour notes backed by tests',
  expected:
    'Each note shows a status badge. Highlight behaviour runs the scripted interaction behind the note and reports verified or failing.',
  controls: [check('regression', 'inject regression', false)],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.items = [{ value: 'a', header: 'Shipping', content: 'Details' }];
    for (const note of accordionBehaviourNotes)
      button(`Highlight: ${note.id}`, () => {
        void verifyBehaviourNotes(accordionStateSuite, runAccordionSuite, [note.id], {
          injectRegression: Boolean(values.regression),
        }).then(([status]) =>
          log(`${status?.status}: ${note.text}${status?.error ? ` (${status.error})` : ''}`),
        );
      });
  },
});
