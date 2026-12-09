import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { choice, slider, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host, {
  view: 'week',
  sizing: 'auto',
  stickyTarget: scroller,
  stickyOffset: () => nav.offsetHeight,
  stickyRegions: ['header', 'toolbar', 'columns'],
});
calendar.mount();`;

export default {
  featureId: "CALE-A01-F13",
  title: "Sticky header against page scroll with offset",
  description:
    "Pin the header, toolbar and column headers below a fixed nav while an auto-height calendar scrolls with the page.",
  expectedBehavior:
    "Scrolling pins the selected regions directly below the nav, accumulated in order. They unstick when the bottom of the calendar scrolls past them.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Property",
      name: "stickyTarget",
      description:
        "The scroller the regions stick to: 'page' or an ancestor element. An ancestor with overflow: hidden between the calendar and the scroller breaks sticky positioning and logs a warning.",
      type: "'body' | 'page' | HTMLElement",
    },
    {
      kind: "Property",
      name: "stickyOffset",
      description:
        "Distance below the top of the scroller: a number, a CSS length or a function that returns a number (evaluated on every size update).",
      type: "number | string | (() => number)",
    },
    {
      kind: "Property",
      name: "stickyRegions",
      description:
        "Which regions to pin; stacked regions accumulate their heights.",
      type: "('header' | 'toolbar' | 'columns')[]",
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
    const scroller = doc.createElement('div');
    scroller.style.cssText = 'block-size:360px;overflow:auto;border:1px solid currentColor;position:relative';
    const nav = doc.createElement('div');
    nav.textContent = 'Fake nav (64px)';
    nav.style.cssText = 'position:sticky;inset-block-start:0;z-index:5;block-size:64px;box-sizing:border-box;padding:1rem;background:var(--war-cal-header-bg,Canvas);border-block-end:1px solid currentColor';
    const intro = doc.createElement('p');
    intro.textContent = 'Scroll this panel: it stands in for the page.';
    intro.style.blockSize = '120px';
    const host = doc.createElement('div');
    const outro = doc.createElement('p');
    outro.style.blockSize = '400px';
    outro.textContent = 'Content after the calendar.';
    scroller.append(nav, intro, host, outro);
    const regions = new Set<'header' | 'toolbar' | 'columns'>(['header', 'toolbar', 'columns']);
    const calendar = new WarCalendar(host, {
      view: 'week',
      sizing: 'auto',
      toolbarContent: 'Toolbar',
      stickyTarget: scroller,
      stickyOffset: 64,
      stickyRegions: [...regions],
    });
    calendar.mount();
    const regionToggle = (name: 'header' | 'toolbar' | 'columns') =>
      toggle(doc, `pin ${name}`, true, (checked) => {
        if (checked) regions.add(name);
        else regions.delete(name);
        calendar.setOptions({ stickyRegions: [...regions] });
        calendar.flush();
      });
    target.append(
      slider(doc, 'stickyOffset', 0, 120, 64, (v) => {
        calendar.setOptions({ stickyOffset: v });
        calendar.flush();
      }),
      regionToggle('header'),
      regionToggle('toolbar'),
      regionToggle('columns'),
      choice(doc, 'stickyTarget', ['container', 'page'], 'container', (v) => {
        calendar.setOptions({ stickyTarget: v === 'page' ? 'page' : scroller });
        calendar.flush();
      }),
      scroller,
    );
  },
} satisfies Example;
