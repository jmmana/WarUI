import { buttonFeature } from '../../lib/button-example.js';

export default buttonFeature({
  featureId: 'BUTT-A03-F04',
  title: 'Icon library agnostic',
  description: 'icon-class creates a light DOM icon so any icon font works.',
  expectedBehavior:
    'An element with the supplied classes is rendered in the leading slot.',
  attributes: [['icon-class', 'fa fa-floppy-disk']],
});
