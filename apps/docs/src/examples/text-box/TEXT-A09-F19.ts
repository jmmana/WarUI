import { warTextBoxFilterReaderMatrix } from '@warlockcode/warui';
import { textBoxExample } from '../../lib/text-box-example.js';
import { textBoxStatus, textBoxTable } from '../../lib/text-box-docs-ui.js';

export default textBoxExample(
  'TEXT-A09-F19',
  'Screen-reader matrix: NVDA and JAWS',
  'Windows screen-reader expectations per scenario, browser and mode.',
  {
    setup: (field) => {
      const host = field.parentElement ?? field;
      void textBoxStatus;
      void textBoxTable;
      const rows = [
        ...warTextBoxFilterReaderMatrix({ platform: 'Windows' }),
        ...[],
      ];
      textBoxTable(
        host,
        'Windows screen readers',
        [
          'Scenario',
          'Reader',
          'Browser',
          'Mode',
          'Speech',
          'Status',
          'Verified',
        ],
        rows.map((r) => [
          r.scenario,
          r.reader,
          r.browser,
          r.mode,
          r.speech,
          r.status,
          r.verified,
        ]),
      );
    },
  },
);
