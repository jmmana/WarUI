import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { eventLog, toggle } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host, { showToolbar: false, showFooter: false });
calendar.on('regionvisibilitychange', ({ region, visible }) => {
  console.log(region, visible);
});
calendar.mount();
calendar.setOptions({ showFooter: true });`;

export default {
  featureId: 'CALE-A01-F03',
  title: 'Region visibility toggles',
  description:
    'Show or hide the header, toolbar and footer with options. Hidden regions are removed from the DOM.',
  expectedBehavior:
    'Unchecking a region removes it and the body grows to fill the freed space within the fixed 400px height. Re-checking restores it in its original position. The event log prints a regionvisibilitychange entry for each net change.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'setOptions',
      description:
        'Accepts showHeader, showToolbar and showFooter (default true). Rapid calls are batched into one layout pass per frame; showBody: false is ignored with a warning. If the focused region is removed, focus moves to the first focusable element of the body (or the body) and the change is announced politely.',
      type: '(options: { showHeader?: boolean; showToolbar?: boolean; showFooter?: boolean }) => void',
    },
    {
      kind: 'Method',
      name: 'on',
      description:
        'The regionvisibilitychange event reports { region, visible } for every net visibility change.',
      type: "(type: 'regionvisibilitychange', listener: (detail: { region: RegionName; visible: boolean }) => void) => () => void",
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
    const host = doc.createElement('div');
    host.style.blockSize = '400px';
    const calendar = new WarCalendar(host, {
      toolbarContent: 'Toolbar',
      footerContent: 'Footer',
    });
    const log = eventLog(doc);
    calendar.on('regionvisibilitychange', ({ region, visible }) =>
      log.write(`regionvisibilitychange: ${region} ${visible ? 'shown' : 'hidden'}`),
    );
    calendar.mount();
    target.append(
      toggle(doc, 'showHeader', true, (checked) =>
        calendar.setOptions({ showHeader: checked }),
      ),
      toggle(doc, 'showToolbar', true, (checked) =>
        calendar.setOptions({ showToolbar: checked }),
      ),
      toggle(doc, 'showFooter', true, (checked) =>
        calendar.setOptions({ showFooter: checked }),
      ),
      host,
      log.element,
    );
  },
} satisfies Example;