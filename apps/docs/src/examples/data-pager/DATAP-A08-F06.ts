import {
  button,
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';
import { createDataPagerField, type WarDataPager } from '@warlockcode/warui';

export default dataPagerExample(
  {
    featureId: 'DATAP-A08-F06',
    title: 'Forms and state integration',
    description: 'A form field exposes value, dirty state and reset.',
    expectedBehavior: 'The library shows the right state.',
    controls: [
      choice('library', 'Library', 'react-hook-form', [
        'react-hook-form',
        'angular-forms',
        'generic',
      ]),
    ],
    render(target, values) {
      const { pager } = dataPager(target, [['total', '95']]);
      const note = target.ownerDocument.createElement('p');
      target.append(note);
      const field = createDataPagerField(
        pager as unknown as WarDataPager,
        (value, dirty) => {
          note.textContent = `${String(values.library)}: value=${value} dirty=${String(dirty)}`;
        },
      );
      button(target, 'Reset field', () => field.reset());
    },
  },
  (frame) => dataPagerSource(frame, [['total', '95']]),
);
