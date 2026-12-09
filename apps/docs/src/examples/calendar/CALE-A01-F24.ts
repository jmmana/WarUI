import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { action, eventLog, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(hiddenPanel, { deferLayoutWhenHidden: true });
calendar.on('layoutdeferred', () => console.log('deferred'));
calendar.mount();
hiddenPanel.hidden = false;`;

export default {
  featureId: "CALE-A01-F24",
  title: "Mounting in hidden containers",
  description:
    "Defer layout while the host has no size and run it automatically once it becomes visible.",
  expectedBehavior:
    "With the option on the log shows layoutdeferred at mount and firstpaint when the tab opens, and the calendar renders correctly. With it off the calendar renders collapsed until updateSize is called.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Property",
      name: "deferLayoutWhenHidden",
      description:
        "Skips layout while the host has no size; the host is observed and layout runs in the first frame with a size.",
      type: "boolean",
    },
    {
      kind: "Event",
      name: "layoutdeferred",
      description:
        "Fires at mount when layout is deferred.",
      type: "{}",
    },
    {
      kind: "Event",
      name: "firstpaint",
      description:
        "Fires after the deferred layout runs.",
      type: "{ breakpoint; width; height }",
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
    let defer = true;
    const tabA = doc.createElement('div');
    tabA.textContent = 'Tab A content';
    const tabB = doc.createElement('div');
    tabB.hidden = true;
    const log = eventLog(doc);
    let current: WarCalendar | undefined;
    const rebuild = () => {
      current?.destroy();
      tabB.replaceChildren();
      tabB.hidden = true;
      tabA.hidden = false;
      const cal = new WarCalendar(tabB, { sizing: 'auto', deferLayoutWhenHidden: defer });
      current = cal;
      cal.on('layoutdeferred', () => log.write('layoutdeferred'));
      cal.on('firstpaint', () => log.write('firstpaint'));
      cal.mount();
      log.write(`mounted hidden; layout passes: ${cal.layoutPasses}`);
    };
    target.append(
      toggle(doc, 'deferLayoutWhenHidden', true, (checked) => {
        defer = checked;
        rebuild();
      }),
      action(doc, 'Switch tabs', () => {
        const showB = tabB.hidden;
        tabA.hidden = showB;
        tabB.hidden = !showB;
      }),
      action(doc, 'updateSize', () => current?.updateSize()),
      tabA,
      tabB,
      log.element,
    );
    rebuild();
  },
} satisfies Example;
