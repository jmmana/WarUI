import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A05-F07', {
  title: 'Warnings and soft rules',
  text: 'Warnings are shown but never block.',
  props: { warn: (value) => (value === 'free' ? 'No backups on Free.' : '') },
});
