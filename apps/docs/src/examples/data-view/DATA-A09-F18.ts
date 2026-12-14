import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A09-F18',
  title: 'Reduced-motion support',
  expected:
    'With reducedMotion system and the OS preference on, or with always, animations and smooth scrolling stop while skeletons stay visible. never plays full motion and logs a caution.',
  controls: [
    choice('motion', 'reducedMotion', 'system', ['system', 'always', 'never']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log, button) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.a11y = {
      label: 'Cards',
      announcer: 'off',
      reducedMotion: values.motion as 'always',
    };
    element.data = Array.from({ length: 20 }, (_, id) => ({
      id,
      name: `Card ${id + 1}`,
    }));
    button('Report motion state', () =>
      log(`reduced: ${String(element.hasAttribute('data-reduced-motion'))}`),
    );
  },
});
