import { COLOR_PICKER_SIZE_MANIFEST, sizeReport } from '@warlockcode/warui';
import {
  colorpickerExample,
  numberControl,
} from '../../lib/color-picker-example.js';

export default colorpickerExample({
  id: 'COLO-A12-F09',
  title: 'Bundle-size budgets and live size report',
  expected:
    'Budgets come from the published size manifest and the totals match it exactly.',
  controls: [
    numberControl('limit', 'budget threshold (bytes)', 15815, 1000, 40000),
  ],
  setup(e, v, log) {
    e.panels = ['area'];
    const report = sizeReport(COLOR_PICKER_SIZE_MANIFEST, Number(v.limit));
    log(
      report.entries
        .map(
          (x) =>
            `${x.entry}: ${x.gzip} / ${report.budget} gzip ${x.over ? 'OVER' : 'ok'}`,
        )
        .join('\n'),
    );
  },
});
