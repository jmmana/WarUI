import { formBindings } from '../../lib/form-bindings.js';
import { formLibraryExample } from '../../lib/form-library-example.js';

export default formLibraryExample({
  featureId: 'RANG-A10-F06',
  title: 'Forms and state integration',
  description:
    'Real form libraries hold the value, dirty and touched state, reset it and push outside updates.',
  tag: 'war-range-slider',
  binding: formBindings['range-slider'],
});
