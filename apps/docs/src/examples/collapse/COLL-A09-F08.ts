import {
  reliabilityExample,
  native,
  panel,
} from '../../lib/collapse-reliability-example.js';
import { choice } from '../../lib/element-example.js';

export default reliabilityExample(
  'COLL-A09-F08',
  'Empty, loading and invalid data states',
  'Switch the data state. Each state shows its own content and says what to do next.',
  [
    choice('state', 'Data', 'ready', [
      'ready',
      'empty',
      'loading',
      'partial',
      'invalid',
    ]),
  ],
  async (target, { state }) => {
    const { classifyData } =
      await import('@warlockcode/warui/components/collapse/reliability');
    const data: Record<string, unknown> = {
      ready: [1, 2, 3],
      empty: [],
      loading: [1],
      partial: [1, Number.NaN, 3],
      invalid: [-1, Number.NaN],
    };
    const key = String(state);
    const report = classifyData(data[key], { loading: key === 'loading' });
    const view = await native(target);
    view.open = true;
    view.emptyText = 'There is no data yet.';
    view.loading = report.state === 'loading';
    view.invalid = report.state === 'invalid' || report.state === 'partial';
    if (report.state === 'empty') view.replaceChildren();
    else
      view.textContent = `${report.valid.length} valid value(s): ${report.valid.join(', ')}`;
    panel(target, 'Next step').value = `${report.state}: ${report.next}`;
  },
  '<war-collapse label="Totals" open invalid empty-text="No data yet"></war-collapse>',
);
