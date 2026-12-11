import {
  multiSelectControlAdapter,
  multiSelectRhfProps,
  multiSelectSchemaValidator,
} from '@warlockcode/warui';
import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F25',
  'Schema-Agnostic Validation Adapter',
  'multiSelectSchemaValidator turns any safeParse-style schema into a validator.',
  [],
  {
    setup: (f) => {},
    actions: [
      [
        'Validate',
        async (f) => {
          const v = multiSelectSchemaValidator({
            safeParse: (x: unknown) =>
              Array.isArray(x) && x.length > 1
                ? { success: true }
                : {
                    success: false,
                    error: { issues: [{ message: 'Pick two.' }] },
                  },
          });
          return { issue: v(['Japan'], { options: [], siblings: {} }) };
        },
      ],
    ],
  },
);
