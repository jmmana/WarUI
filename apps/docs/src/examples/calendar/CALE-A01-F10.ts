import type { Example } from '../../lib/examples.js';
import { WarCalendar, WarCalendarResponsive } from '@warlockcode/warui';
import type { ResponsiveMap } from '@warlockcode/warui';
import { toggle } from '../../lib/calendar-demo.js';

const source = `import { WarCalendar, WarCalendarResponsive } from '@warlockcode/warui';

const defaults = { showToolbar: true, showFooter: true, toolbarContent: 'Prev · Today · Next' };
const calendar = new WarCalendar(host, { footerContent: 'Footer' });
calendar.mount();

const responsive = new WarCalendarResponsive(host, {
  defaults,
  responsive: {
    xs: { showFooter: false, toolbarContent: '☰ Menu' },
    sm: { showFooter: false },
  },
});
responsive.on('optionsresolved', ({ options }) => calendar.setOptions(options));
responsive.start();

// Precedence: defaults < base options < breakpoint override < pinned runtime options.
responsive.setOptions({ showToolbar: false }, { pinned: true });
responsive.unpin('showToolbar');`;

interface DemoOptions {
  showHeader: boolean;
  showToolbar: boolean;
  showFooter: boolean;
  toolbarContent: string | null;
}

const initialMap: ResponsiveMap<DemoOptions> = {
  xs: { showFooter: false, toolbarContent: '☰ Menu' },
  sm: { showFooter: false },
};

export default {
  featureId: 'CALE-A01-F10',
  title: 'Per-breakpoint option overrides',
  description:
    'Override any option per breakpoint through a declarative map instead of imperative resize listeners.',
  expectedBehavior:
    'Dragging the width handle across a breakpoint applies the mapped overrides (xs and sm hide the footer, xs collapses the toolbar into a menu) and updates the resolved options panel. Leaving the breakpoint reverts to the base options. Pinning showToolbar keeps it hidden at every width.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'responsive',
      description:
        'Map of breakpoint name to partial options (exact match on the active breakpoint). Unknown keys log a warning and are ignored. Nested objects are deep-merged; arrays and functions replace.',
      type: 'Record<string, DeepPartial<Options>>',
    },
    {
      kind: 'Property',
      name: 'resolvedOptions',
      description:
        'Options after layering defaults, base options, the breakpoint override and pinned runtime options, in that order.',
      type: 'Readonly<Options>',
    },
    {
      kind: 'Event',
      name: 'optionsresolved',
      description:
        'Emitted once per breakpoint change (one layout pass) and after option changes that alter the result. The detail lists the changed top-level keys. A loop guard allows at most 2 re-evaluations when an override changes the width; focus on the equivalent date cell after a view change is the responsibility of the calendar that applies the options.',
      type: '{ breakpoint: string; options: Options; changed: string[] }',
    },
    {
      kind: 'Method',
      name: 'setOptions',
      description:
        'Merges into the base layer, or into the pinned layer with { pinned: true } so the values win over breakpoint overrides. unpin(...keys) removes pinned keys.',
      type: '(options: DeepPartial<Options>, settings?: { pinned?: boolean }) => void',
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
    host.style.cssText =
      'block-size:360px;inline-size:700px;max-inline-size:100%;border:1px solid currentColor;overflow:hidden';

    const width = doc.createElement('input');
    width.type = 'range';
    width.min = '240';
    width.max = '1100';
    width.step = '10';
    width.value = '700';
    const widthLabel = doc.createElement('label');
    widthLabel.append('Container width ', width);

    const editor = doc.createElement('textarea');
    editor.rows = 8;
    editor.cols = 52;
    editor.setAttribute('aria-label', 'Responsive map (JSON)');
    editor.value = JSON.stringify(initialMap, null, 2);
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');

    const panel = doc.createElement('pre');
    panel.setAttribute('aria-label', 'Resolved options');
    panel.hidden = true;

    target.append(
      widthLabel,
      toggle(doc, 'Show resolved options panel', false, (checked) => {
        panel.hidden = !checked;
      }),
      toggle(doc, 'Pin showToolbar: false (runtime override)', false, (checked) => {
        if (checked) responsive.setOptions({ showToolbar: false }, { pinned: true });
        else responsive.unpin('showToolbar');
      }),
      host,
      editor,
      status,
      panel,
    );

    const calendar = new WarCalendar(host, { footerContent: 'Footer' });
    calendar.mount();
    const responsive = new WarCalendarResponsive<DemoOptions>(host, {
      defaults: {
        showHeader: true,
        showToolbar: true,
        showFooter: true,
        toolbarContent: 'Prev · Today · Next',
      },
      responsive: initialMap,
    });
    responsive.on('optionsresolved', ({ breakpoint, options }) => {
      calendar.setOptions(options);
      panel.textContent = JSON.stringify({ breakpoint, options }, null, 2);
    });
    responsive.start();

    width.addEventListener('input', () => {
      host.style.inlineSize = `${width.value}px`;
      responsive.update();
    });
    editor.addEventListener('change', () => {
      try {
        const parsed: unknown = JSON.parse(editor.value);
        if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
          throw new TypeError('The responsive map must be a JSON object.');
        }
        responsive.setResponsive(parsed as ResponsiveMap<DemoOptions>);
        status.textContent = 'Responsive map applied.';
      } catch (error) {
        status.textContent = `Invalid map: ${
          error instanceof Error ? error.message : String(error)
        }`;
      }
    });
  },
} satisfies Example;