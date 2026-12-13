import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A09-F17',
  title: 'Checkbox selection mode',
  expected:
    'Clicking a checkbox toggles that item only, without expanding it. Clicking the header text still toggles expansion. Single mode uses radio semantics.',
  controls: [
    choice('mode', 'selectionMode', 'multiple', ['none', 'single', 'multiple']),
    check('locked', 'Item 4 selectable=false'),
    choice('position', 'Checkbox position', 'start', ['start', 'end']),
  ],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.items = Array.from({ length: 10 }, (_, i) => ({
      value: `r${i + 1}`,
      header: `Report section ${i + 1}`,
      content: 'Report details',
      selectable: !(values.locked && i === 3),
    }));
    accordion.selectionMode = values.mode as 'none' | 'single' | 'multiple';
    accordion.selectionPosition = values.position === 'end' ? 'end' : 'start';
    accordion.addEventListener('war-selection-change', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
    button('Clear selection', () => accordion.clearSelection());
  },
});
