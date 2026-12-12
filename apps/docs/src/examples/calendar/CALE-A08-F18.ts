import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { mountCalendar, sampleEvents } from '../../lib/calendar-demo.js';

const source = "import { WarCalendar } from '@warlockcode/warui';\n\nconst calendar = new WarCalendar(document.querySelector('#host'), { navigationTransition: 'slide', transitionDuration: 250, respectReducedMotion: true });\ncalendar.mount();";

export default {
  featureId: "CALE-A08-F18",
  title: "Navigation Transitions and Reduced Motion",
  description: "Navigation slides or fades the body; reduced motion makes it instant.",
  expectedBehavior: "Next slides content one way and prev the other; the navigated event fires after the animation.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Option",
      name: "navigationTransition",
      description: "Transition style.",
      type: "'none' | 'slide' | 'fade'",
    },
    {
      kind: "Option",
      name: "transitionDuration",
      description: "Milliseconds.",
      type: "number",
    },
    {
      kind: "Option",
      name: "respectReducedMotion",
      description: "Skips animation under prefers-reduced-motion.",
      type: "boolean",
    },
    {
      kind: "Event",
      name: "navigated",
      description: "Fires when the transition has finished.",
      type: "{ from: Date; to: Date }",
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
    const { calendar } = mountCalendar(doc, target, (host) => new WarCalendar(host, { ...{ navigationTransition: 'slide', transitionDuration: 250, respectReducedMotion: true }, toolbarLayout: { start: ['prev', 'next', 'today'], center: ['title'], end: ['views'] }, events: sampleEvents() }));

  },
} satisfies Example;
