import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { wheelNavigation: true, wheelModifier: 'alt', wheelThreshold: 60, wheelCooldown: 400 });\ncalendar.mount();";

export default {
  featureId: "CALE-A08-F17",
  title: "Mouse Wheel and Trackpad Navigation",
  description: "Wheel deltas accumulate and navigate once per cooldown window while a modifier key is held.",
  expectedBehavior: "Hold Alt and scroll to change the period; without the modifier the page scrolls normally.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "wheelNavigation",
      description: "Enables wheel navigation.",
      type: "boolean",
    },
    {
      kind: "Option",
      name: "wheelModifier",
      description: "Key that must be held.",
      type: "'none' | 'ctrl' | 'shift' | 'alt'",
    },
    {
      kind: "Option",
      name: "wheelThreshold",
      description: "Accumulated delta that navigates.",
      type: "number",
    },
    {
      kind: "Option",
      name: "wheelCooldown",
      description: "Milliseconds ignored after a navigation.",
      type: "number",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ wheelNavigation: true, wheelModifier: 'alt', wheelThreshold: 60, wheelCooldown: 400 }, toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, events: sampleEvents() }));

  },
} satisfies Example;
