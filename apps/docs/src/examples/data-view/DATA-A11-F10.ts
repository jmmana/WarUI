import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A11-F10',
  title: 'Transition and animation tokens with reduced-motion support',
  expected:
    'Motion uses --war-dv-duration-* and --war-dv-easing-standard. Off removes all motion, reduced keeps opacity fades only. war-animation-start and war-animation-end fire.',
  controls: [
    choice('animations', 'animations', 'on', ['on', 'off', 'reduced']),
    choice('easing', 'easing', 'standard', [
      'standard',
      'emphasized',
      'linear',
    ]),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log, button) {
    element.keyField = 'id';
    element.theme = {
      animations:
        values.animations === 'on'
          ? true
          : values.animations === 'off'
            ? false
            : 'reduced',
      easing: String(values.easing),
    };
    element.data = Array.from({ length: 6 }, (_, id) => ({
      id,
      name: `Row ${id}`,
    }));
    element.addEventListener('war-animation-end', () => log('animation end'));
    button('Add row', () => {
      element.data = [...(element.data as []), { id: Date.now(), name: 'New' }];
    });
  },
});
