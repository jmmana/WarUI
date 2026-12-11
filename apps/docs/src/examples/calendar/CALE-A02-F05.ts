import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, choice, eventLog } from '../../lib/calendar-demo.js';

const source = "const calendar = new WarCalendar(el, { adjacentDayClickAction: 'select' });\ncalendar.on('dateclick', (e) => console.log(e.iso, e.adjacent));\ncalendar.mount();";

export default {
  featureId: "CALE-A02-F05",
  title: "Adjacent-day click behaviour",
  description: "Choose whether clicking a leading or trailing day navigates, selects in place or does nothing.",
  expectedBehavior: "With navigate the view moves to that month, with select the date is selected and the month stays, with none only dateclick fires (adjacent: true).",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "adjacentDayClickAction",
      description: "What an activated adjacent day does in addition to dateclick.",
      type: "'navigate' | 'select' | 'none'",
    },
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
    const log = eventLog(doc);
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { adjacentDayClickAction: 'select' }));
    calendar.on('dateclick', (e) => log.write(`${e.iso} adjacent=${e.adjacent}`));
    target.prepend(choice(doc, 'adjacentDayClickAction', ['navigate', 'select', 'none'], 'select', (v) => calendar.setOptions({ adjacentDayClickAction: v as 'none' })));
    target.append(log.element);
  },
} satisfies Example;
