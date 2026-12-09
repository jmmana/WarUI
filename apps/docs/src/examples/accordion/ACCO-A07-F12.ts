import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A07-F12',
  title: 'Bidirectional text isolation in headers',
  expected:
    'A bdi element keeps a mixed-direction header from scrambling the order around it.',
  controls: [],
  attributes: () => [['dir', 'rtl']],
  markup: () =>
    `<war-accordion-item value="a" header=""><span slot="header">Order <bdi>#A-12 (ABC)</bdi> عاجل</span><p slot="panel">Details.</p></war-accordion-item>`,
});
