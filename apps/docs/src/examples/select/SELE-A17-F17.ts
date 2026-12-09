import { selectExample } from '../../lib/select-example.js';

export default selectExample({
  id: 'SELE-A17-F17',
  title: 'Focus ring tokens',
  description:
    '--war-select-focus-ring-width, -color and -offset restyle the keyboard focus ring.',
  setup(element, target) {
    target.style.setProperty('--war-select-focus-ring-width', '4px');
    target.style.setProperty('--war-select-focus-ring-offset', '4px');
    void element;
  },
});
