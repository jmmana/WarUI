import { selectExample } from '../../lib/select-example.js';

export default selectExample({
  id: 'SELE-A17-F23',
  title: 'Motion tokens and reduced motion',
  description:
    '--war-select-motion-duration and -easing set the panel and label motion; reduced motion turns it off.',
  setup(element, target) {
    target.style.setProperty('--war-select-motion-duration', '400ms');
    void element;
  },
});
