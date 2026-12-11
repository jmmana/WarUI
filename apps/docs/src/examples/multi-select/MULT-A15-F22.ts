import {
  multiSelectControlAdapter,
  multiSelectRhfProps,
  multiSelectSchemaValidator,
} from '@warlockcode/warui';
import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F22',
  'Angular Reactive Forms Integration',
  'multiSelectControlAdapter exposes writeValue, registerOnChange and registerOnTouched for a ControlValueAccessor.',
  [],
  {
    setup: (f) => {},
    actions: [
      [
        'Write value',
        async (f) => {
          const a = multiSelectControlAdapter(f);
          a.writeValue(['Japan']);
          return { value: f.value };
        },
      ],
    ],
  },
);
