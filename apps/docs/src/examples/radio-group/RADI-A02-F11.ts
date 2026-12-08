import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A02-F11', {
  title: 'Pointer and touch details',
  text: 'Targets are at least 44 pixels and give pressed feedback.',
  props: { touchTargets: true },
});
