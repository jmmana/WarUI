import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A19-F10',
  'Scroll Containment and Background Scroll Lock',
  'Open it and scroll past the list end: the page behind does not move.',
  {
    attributes: [['label', 'Row']],
    options: numbered,
    setup: (el, target) => {
      const tall = el.ownerDocument.createElement('p');
      tall.textContent = 'Page content below. '.repeat(400);
      target.append(tall);
    },
    actions: {
      'lock page': (el) => (el.lockBodyScroll = true),
      unlocked: (el) => (el.lockBodyScroll = false),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
