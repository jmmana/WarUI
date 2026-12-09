import { formBindings } from '../../lib/form-bindings.js';
import { formLibraryExample } from '../../lib/form-library-example.js';

export default formLibraryExample({
  featureId: 'INPU-A06-F12',
  title: 'Integration with form libraries',
  description:
    'Registration, touched state and nested grouped values with popular form libraries.',
  tag: 'war-input-group',
  binding: formBindings['input-group'],
});
