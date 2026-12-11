import {
  multiSelectControlAdapter,
  multiSelectRhfProps,
  multiSelectSchemaValidator,
} from '@warlockcode/warui';
import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F21',
  'React Hook Form Integration',
  'multiSelectRhfProps maps a Controller field to value, onChange and onBlur props.',
  [],
  {
    setup: (f) => {},
    actions: [
      [
        'Adapt field',
        async (f) => {
          const props = multiSelectRhfProps({
            name: 'c',
            value: ['Japan'],
            onChange: () => {},
            onBlur: () => {},
          });
          return { name: props.name, value: props.value };
        },
      ],
    ],
  },
);
