import type { Example } from '../../lib/examples.js';
import { mountSelectDemo } from './_demo/select-demo.js';

const source =
  "let limit = true;\nlet log = (_: string) => {};\nconst { selection, ids, demo } = mountSelectDemo(target, {\n  selection: {\n    onSelectionChanging: (change) => {\n      if (!limit || change.next.length <= 3) return true;\n      log(`vetoed ${change.next.length} rows`);\n      return false;\n    },\n    onSelectionChanged: (change) => log(`+${change.added.join(',') || '-'} -${change.removed.join(',') || '-'}`),\n  },\n});\nconst events = demo.log('Selection events');\nlog = (message) => events.add(message);\ndemo.toggle('Limit to 3', true, (on) => (limit = on));\ndemo.button('Select all', () => selection.toggleScope(ids()));";

export default {
  featureId: 'GRID-A11-F08',
  title: 'Selection events and cancellable changes',
  description:
    'Emits a before-change event that can veto or modify a pending selection change, and an after-change event with a diff. The source (click, keyboard, api, selectAll, reload) is included. This lets applications enforce limits, such as a maximum of 5 selected rows, and track analytics locally.',
  expectedBehavior:
    'Selections above 3 rows are refused while the limit is on; every change is logged.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Event',
      name: 'onSelectionChanging',
      description: 'Return false to veto or a list to replace.',
    },
    {
      kind: 'Event',
      name: 'onSelectionChanged',
      description: 'Reports added and removed ids.',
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
    let limit = true;
    let log = (_: string) => {};
    const { selection, ids, demo } = mountSelectDemo(target, {
      selection: {
        onSelectionChanging: (change) => {
          if (!limit || change.next.length <= 3) return true;
          log(`vetoed ${change.next.length} rows`);
          return false;
        },
        onSelectionChanged: (change) =>
          log(
            `+${change.added.join(',') || '-'} -${change.removed.join(',') || '-'}`,
          ),
      },
    });
    const events = demo.log('Selection events');
    log = (message) => events.add(message);
    demo.toggle('Limit to 3', true, (on) => (limit = on));
    demo.button('Select all', () => selection.toggleScope(ids()));
  },
} satisfies Example;
