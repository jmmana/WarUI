import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A18-F21',
  'Localized screen-reader announcements',
  'The live region speaks the translated text.',
  {
    attributes: [['clearable', true]],
    options: plain,
    props: {
      messages: { selected: '{label} seleccionado', cleared: 'Sin selección' },
    },
    state: (el) =>
      `announced: ${el.shadowRoot?.querySelector('[role=status]')?.textContent ?? ''}`,
  },
);
