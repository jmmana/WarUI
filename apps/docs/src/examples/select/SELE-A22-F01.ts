import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A22-F01',
  'Panel header slot',
  'A header above the options. Navigation skips it and screen readers hear it with the list.',
  {
    attributes: [['label', 'Country']],
    options: cities,
    setup: (el) => {
      const area = el.ownerDocument.createElement('div');
      area.slot = 'header';
      area.innerHTML = '<strong>Choose a city</strong><br />Offices only';
      el.append(area);
    },
    actions: {
      'toggle header': (el) => (el.hidePanelHeader = !el.hidePanelHeader),
      open: (el) => el.show(),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
