import {
  reliabilityExample,
  native,
  panel,
  slider,
} from '../../lib/collapse-reliability-example.js';
import { choice } from '../../lib/element-example.js';

export default reliabilityExample(
  'COLL-A09-F02',
  'Large data sets',
  'Choose a size and a method. Only a bounded number of panels render and the summary says what is hidden.',
  [
    slider('size', 'Panels', 10000, 0, 100000),
    choice('method', 'Method', 'windowing', [
      'windowing',
      'sampling',
      'aggregate',
    ]),
  ],
  async (target, { size, method }) => {
    const { limitItems } =
      await import('@warlockcode/warui/components/collapse/reliability');
    const data = Array.from({ length: Number(size) }, (_, index) => index + 1);
    const limited = limitItems(data, {
      maxPoints: 20,
      method:
        method === 'sampling' || method === 'aggregate' ? method : 'windowing',
    });
    const list = target.ownerDocument.createElement('div');
    list.setAttribute('role', 'list');
    for (const item of limited.items) {
      const view = await native(
        list,
        typeof item === 'number'
          ? `Panel ${item}`
          : `Panels ${item.from + 1} to ${item.to + 1} (${item.count})`,
      );
      view.setAttribute('role', 'listitem');
    }
    target.append(list);
    panel(target, 'Summary').value =
      `Showing ${limited.shown} of ${limited.total}. ${limited.hidden ? `${limited.hidden} hidden. ` : ''}${limited.summarized ? 'Summarised. ' : ''}${limited.accuracy}`;
  },
  "import { limitItems } from '@warlockcode/warui/components/collapse/reliability';\nconst { items, hidden, summarized } = limitItems(rows, { maxPoints: 20, method: 'windowing' });",
);
