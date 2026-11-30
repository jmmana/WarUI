import type { Example } from '../../lib/examples.js';
import { WarCalendar } from '@warlockcode/warui';
import { toggle } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar } from '@warlockcode/warui';

const calendar = new WarCalendar(host, {
  footerContent: 'Legend',
  toolbarContent: filterButton,
  renderRegion: ({ region }) => (region === 'header' ? 'Custom header' : undefined),
});
calendar.mount();
calendar.getRegionElement('footer');`;

const css = `
.cal-demo [data-region='header'] { --c: #d33; }
.cal-demo [data-region='toolbar'] { --c: #28a; }
.cal-demo [data-region='body'] { --c: #c80; }
.cal-demo [data-region='footer'] { --c: #2a2; }
.cal-demo[data-overlay] [data-region] {
  outline: 2px solid var(--c);
  outline-offset: -2px;
  position: relative;
  min-block-size: 1.75rem;
}
.cal-demo[data-overlay] [data-region]::after {
  content: attr(data-region);
  position: absolute;
  inset-block-start: 0;
  inset-inline-end: 0;
  padding: 2px 4px;
  font: 10px/1 monospace;
  background: var(--c);
  color: #fff;
}`;

export default {
  featureId: 'CALE-A01-F02',
  title: 'Shell regions',
  description:
    'The calendar shell has four regions in a fixed order: header, toolbar, body and footer.',
  expectedBehavior:
    'Each region is outlined and labelled. Injected content appears only in its region. Replacing the header swaps the default title for custom markup while the other regions stay unchanged.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'getRegionElement',
      description:
        'Returns the live element of a region (class war-calendar__<region>, data-region attribute) or null for an unknown or hidden region.',
      type: "(name: 'header' | 'toolbar' | 'body' | 'footer') => HTMLElement | null",
    },
    {
      kind: 'Method',
      name: 'setOptions',
      description:
        'Updates headerContent, toolbarContent, footerContent (text or node appended to the region) and renderRegion (replaces default content; null hides the region; a thrown error emits an error event and falls back to the default).',
      type: '(options: WarCalendarOptions) => void',
    },
    {
      kind: 'Method',
      name: 'on',
      description: 'Subscribes to the error and regionvisibilitychange events.',
      type: '(type: keyof WarCalendarEventMap, listener: (detail) => void) => () => void',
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
    const style = doc.createElement('style');
    style.textContent = css;
    const host = doc.createElement('div');
    host.className = 'cal-demo';
    host.toggleAttribute('data-overlay', true);
    const calendar = new WarCalendar(host);
    calendar.mount();

    const legend = doc.createElement('span');
    legend.textContent = 'Legend: ● Event';
    const filter = doc.createElement('button');
    filter.type = 'button';
    filter.textContent = 'Filter';

    target.append(
      style,
      toggle(doc, 'Region outline overlay', true, (checked) =>
        host.toggleAttribute('data-overlay', checked),
      ),
      toggle(doc, 'Inject footer legend', false, (checked) =>
        calendar.setOptions({ footerContent: checked ? legend : null }),
      ),
      toggle(doc, 'Inject toolbar button', false, (checked) =>
        calendar.setOptions({ toolbarContent: checked ? filter : null }),
      ),
      toggle(doc, 'Replace header with render function', false, (checked) =>
        calendar.setOptions({
          renderRegion: checked
            ? ({ region }) => {
                if (region !== 'header') return undefined;
                const title = doc.createElement('strong');
                title.textContent = 'Custom header';
                return title;
              }
            : null,
        }),
      ),
      host,
    );
  },
} satisfies Example;