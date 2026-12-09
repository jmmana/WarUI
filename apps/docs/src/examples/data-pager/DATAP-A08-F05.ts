import {
  button,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';
import { bindDataPager, type WarDataPager } from '@warlockcode/warui';

export default dataPagerExample(
  {
    featureId: 'DATAP-A08-F05',
    title: 'Blazor integration',
    description:
      'The Blazor wrapper follows a bound model and reports changes.',
    expectedBehavior: 'The model follows the component.',
    controls: [
      {
        name: 'controlled',
        label: 'Controlled mode',
        type: 'checkbox',
        default: false,
      },
    ],
    render(target, values) {
      const { pager } = dataPager(target, [['total', '95']]);
      const note = target.ownerDocument.createElement('p');
      target.append(note);
      const binding = bindDataPager(pager as unknown as WarDataPager, {
        controlled: Boolean(values.controlled),
        onChange: (model) => {
          note.textContent = `Blazor model state: ${JSON.stringify(model)}`;
          if (values.controlled) binding.set(model);
        },
      });
      button(target, 'Set page 5 from the host', () =>
        binding.set({ page: 5 }),
      );
    },
  },
  (frame) => dataPagerSource(frame, [['total', '95']]),
);
