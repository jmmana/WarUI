import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A07-F11', {
  title: 'Touch and magnification',
  text: 'Large targets and wrapping text survive zoom.',
  props: { touchTargets: true, size: 'lg' },
});
