import { createLayoutStore, type ChangeMeta, type PanelRecord } from '@warlockcode/warui-core';
import { dashboardExample, docItems, lines, toggle } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A06-F04',
  title: 'Controlled mode with layout and onLayoutChange',
  description: 'The host owns the layout and decides whether a requested change is applied.',
  expectedBehavior: 'A change only calls onLayoutChange. If the host accepts it by passing the new layout the dashboard updates; if the host refuses nothing changes.',
  controls: [toggle('accept', 'Host accepts changes', true)],
  api: [{ kind: 'Option', name: 'layout', type: 'PanelRecord[]', description: 'Controlled layout.' }, { kind: 'Event', name: 'onLayoutChange', type: '(next, meta)', description: 'Requests a change.' }],
  code: `const store = createLayoutStore({ layout: hostState, onLayoutChange: (next, meta) => { if (ok(meta)) hostState = next; } });`,
  render(target, v, doc) {
    let host: PanelRecord[] = docItems.map((p) => ({ ...p }));
    const log: string[] = [];
    const onLayoutChange = (next: PanelRecord[], meta: ChangeMeta) => {
      log.push(`onLayoutChange ${meta.reason}/${meta.phase} [${meta.panelIds}]`);
      if (v.accept) host = next;
    };
    const make = () => createLayoutStore({ layout: host, onLayoutChange });
    make().setLayout(host.map((p) => (p.id === 'orders' ? { ...p, x: 9 } : p)), 'drag');
    target.append(lines(doc, 'Events', log), lines(doc, 'Host state', make().getLayout().map((p) => `${p.id}: x ${p.x}`)));
  },
});
