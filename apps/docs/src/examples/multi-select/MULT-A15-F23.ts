import {
  multiSelectControlAdapter,
  multiSelectRhfProps,
  multiSelectSchemaValidator,
} from '@warlockcode/warui';
import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F23',
  'Angular Template-Driven ngModel',
  'The same adapter backs ngModel: changes flow out through registerOnChange.',
  [],
  {
    setup: (f) => {},
    actions: [
      [
        'Listen',
        async (f) => {
          const a = multiSelectControlAdapter(f);
          let seen: unknown = null;
          a.registerOnChange((v) => {
            seen = v;
          });
          f.select('Canada');
          await f.updateComplete;
          return { seen };
        },
      ],
    ],
  },
);
