import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A10-F20',
  'RTL placement mirroring',
  '"start" follows the reading direction: the popup aligns to the right edge in RTL.',
  {
    attributes: [
      ['label', 'City'],
      ['panel-width', 'auto'],
    ],
    options: [...cities, 'Santiago de Compostela, Galicia'],
    actions: {
      rtl: (el) => (el.dir = 'rtl'),
      ltr: (el) => (el.dir = 'ltr'),
      'bottom-start': (el) => (el.placement = 'bottom-start'),
      'bottom-end': (el) => (el.placement = 'bottom-end'),
      'offset 12': (el) => (el.panelOffset = 12),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
