import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { MsRemoteSelection } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A07-F15',
  'Partial data select-all escalation prompt',
  'When only part of the data is loaded the user is offered to select every match.',
  [],
  {
    actions: [
      [
        'Prompt',
        (f) =>
          new MsRemoteSelection(250, () =>
            Array.from(f.options as Iterable<unknown>),
          ).escalationPrompt(),
      ],
    ],
  },
);
