import {
  button,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';
import { bindDataPager, type WarDataPager } from '@warlockcode/warui';

export default dataPagerExample(
  {
    featureId: 'DATAP-A08-F02',
    title: 'React integration',
    description:
      'The React wrapper binds page and onChange, controlled or not.',
    expectedBehavior: 'State follows the component.',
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
          note.textContent = `React state: ${JSON.stringify(model)}`;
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
