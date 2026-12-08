import { selectDemo, numbered, multi } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A22-F02',
  'Panel footer slot',
  'A footer below the list that does not scroll. Tab moves into it and Escape closes.',
  {
    attributes: [multi, ['label', 'Tags']],
    options: numbered,
    setup: (el) => {
      const area = el.ownerDocument.createElement('div');
      area.slot = 'footer';
      area.innerHTML = '<a href="#manage-tags">Manage tags</a>';
      el.append(area);
    },
    actions: {
      'toggle footer': (el) => (el.hidePanelFooter = !el.hidePanelFooter),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
