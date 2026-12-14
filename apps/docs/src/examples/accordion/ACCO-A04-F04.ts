import { check } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A04-F04',
  title: 'Opacity fade combined with height',
  expected: 'With fade the panel also fades while its height changes.',
  controls: [check('fade', 'Fade', true)],
  attributes: (v) =>
    v.fade
      ? [
          ['duration', '500'],
          ['fade', true],
        ]
      : [['duration', '500']],
});
