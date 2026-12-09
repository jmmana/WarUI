import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, mountCalendar } from '../../lib/calendar-demo.js';

const source = `calendar.on('loading', ({ loading }) => spinner.hidden = !loading);`;

export default {
  featureId: "CALE-A09-F14",
  title: "Loading states and indicators",
  description: "While a source is pending the root gets aria-busy and data-loading, and a loading event fires.",
  expectedBehavior: "The status line reads Loading while the slow source runs and Idle afterwards; the root exposes aria-busy during the load.",
  status: 'experimental',
  controls: [],
  api: [
    { kind: "Attribute", name: "aria-busy", type: "\"true\"", description: "Set on the calendar root while any source is loading." },
    { kind: "Event", name: "loading", type: "{ loading: boolean }", description: "Fires when loading starts and ends." },
    { kind: "Property", name: "isLoadingEvents", type: "boolean", description: "True while a request is pending." },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.textContent = 'Idle';
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { eventSources: [{ id: 'slow', events: async ({ start }) => { await new Promise((r) => setTimeout(r, 1200)); return [{ id: `s${start.getTime()}`, title: 'Loaded late', start: new Date(start.getFullYear(), start.getMonth(), start.getDate() + 9, 9) }]; } }] }));
    calendar.on('loading', ({ loading }) => { status.textContent = loading ? 'Loading' : 'Idle'; });
    target.append(action(doc, 'Next', () => calendar.next()), status);
  },
} satisfies Example;
