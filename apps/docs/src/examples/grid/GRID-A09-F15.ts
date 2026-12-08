import { sortModelToQuery } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountSortDemo, sortSamples, sortColumns } from './_demo/sort-demo.js';

const source =
  "let guard = true;\nlet note = (_: string) => {};\nconst { demo } = mountSortDemo(target, sortSamples, sortColumns, {\n  onSortChanging: (event) => {\n    const first = event.nextModel[0];\n    if (guard && first?.columnId === 'id') {\n      note('cancelled: Id');\n      event.preventDefault();\n    } else if (first?.columnId === 'amount')\n      event.setModel([first, { columnId: 'id', direction: 'asc' }]);\n  },\n  onSortChanged: (model) => note(`sortChanged ${sortModelToQuery(model) || 'none'}`),\n});\nconst log = demo.log('Sort events');\nnote = (message) => log.add(message);\ndemo.toggle('Guard Id column', true, (on) => (guard = on));";

export default {
  featureId: 'GRID-A09-F15',
  title: 'Sort Events and Cancellable Sort Changes',
  description:
    'The grid fires sortChanging before a sort is applied and sortChanged after rendering. sortChanging can be cancelled or can modify the proposed model. Both events include the previous model, the next model and the source of the change, which lets apps veto sorts, log analytics or enforce business rules.',
  expectedBehavior:
    'Sorting Id is refused while the guard is on; sorting Amount always adds Id as a second key.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Event',
      name: 'onSortChanging',
      description: 'Cancellable, with preventDefault and setModel.',
    },
    {
      kind: 'Event',
      name: 'onSortChanged',
      description: 'Fires after the model is applied.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    let guard = true;
    let note = (_: string) => {};
    const { demo } = mountSortDemo(target, sortSamples, sortColumns, {
      onSortChanging: (event) => {
        const first = event.nextModel[0];
        if (guard && first?.columnId === 'id') {
          note('cancelled: Id');
          event.preventDefault();
        } else if (first?.columnId === 'amount')
          event.setModel([first, { columnId: 'id', direction: 'asc' }]);
      },
      onSortChanged: (model) =>
        note(`sortChanged ${sortModelToQuery(model) || 'none'}`),
    });
    const log = demo.log('Sort events');
    note = (message) => log.add(message);
    demo.toggle('Guard Id column', true, (on) => (guard = on));
  },
} satisfies Example;
