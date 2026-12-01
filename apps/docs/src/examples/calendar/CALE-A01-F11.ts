import type { Example } from '../../lib/examples.js';
import { WarCalendar, WarCalendarResponsive } from '@warlockcode/warui';

const source = `import { WarCalendarResponsive } from '@warlockcode/warui';

const responsive = new WarCalendarResponsive(host, {
  defaults: { showFooter: true },
  responsive: { xs: { showFooter: false } },
  breakpointSource: 'container', // or 'viewport'
  initialBreakpoint: 'md', // used when no width can be measured (no window)
});
responsive.on('breakpointchange', ({ from, to }) => console.log(from, to));
responsive.start();

// Re-evaluates immediately and emits breakpointchange if the result differs.
responsive.setBreakpointSource('viewport');`;

interface DemoOptions {
  showFooter: boolean;
}

export default {
  featureId: 'CALE-A01-F11',
  title: 'Breakpoint source: container vs viewport',
  description:
    'Choose whether breakpoints are measured against the calendar container or the browser viewport.',
  expectedBehavior:
    'With the container source, the 300px and 900px calendars report different breakpoints. Switching to the viewport source makes both report the same breakpoint, which follows the simulated viewport width.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'breakpointSource',
      description:
        "'container' measures the calendar element (ResizeObserver) and each instance evaluates independently. 'viewport' uses window.innerWidth and updates on window resize. Inside an iframe the viewport is the iframe's. Text zoom or browser zoom changes the CSS pixel width; in embedded contexts the viewport source can mislead the layout. Without a window the source falls back to initialBreakpoint.",
      type: "'container' | 'viewport'",
    },
    {
      kind: 'Method',
      name: 'setBreakpointSource',
      description:
        'Switches the source at runtime, re-evaluates immediately and emits breakpointchange if the result differs.',
      type: "(source: 'container' | 'viewport') => void",
    },
    {
      kind: 'Event',
      name: 'breakpointchange',
      description: 'Emitted when the active breakpoint changes (not on the initial evaluation).',
      type: '{ from: string; to: string }',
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
    let viewport = 1100;

    const sourceSelect = doc.createElement('select');
    for (const value of ['container', 'viewport']) {
      sourceSelect.append(new Option(value, value));
    }
    const sourceLabel = doc.createElement('label');
    sourceLabel.append('breakpointSource ', sourceSelect);

    const viewportSelect = doc.createElement('select');
    for (const value of [320, 700, 1100]) {
      viewportSelect.append(new Option(`${value}px`, String(value), false, value === viewport));
    }
    const viewportLabel = doc.createElement('label');
    viewportLabel.append('Simulated viewport width ', viewportSelect);

    const row = doc.createElement('div');
    row.style.cssText = 'display:flex;flex-wrap:wrap;gap:1rem;align-items:flex-start';
    target.append(sourceLabel, ' ', viewportLabel, row);

    const controllers = [300, 900].map((width) => {
      const cell = doc.createElement('div');
      const label = doc.createElement('p');
      const host = doc.createElement('div');
      host.style.cssText = `inline-size:${width}px;block-size:240px;border:1px solid currentColor;overflow:hidden`;
      cell.append(label, host);
      row.append(cell);
      const calendar = new WarCalendar(host, { footerContent: 'Footer' });
      calendar.mount();
      const controller = new WarCalendarResponsive<DemoOptions>(host, {
        defaults: { showFooter: true },
        responsive: { xs: { showFooter: false }, sm: { showFooter: false } },
        viewportWidth: () => viewport,
      });
      controller.on('optionsresolved', ({ breakpoint, options }) => {
        calendar.setOptions(options);
        label.textContent = `Container ${width}px, breakpoint: ${breakpoint}`;
      });
      controller.start();
      return controller;
    });

    sourceSelect.addEventListener('change', () => {
      const value = sourceSelect.value === 'viewport' ? 'viewport' : 'container';
      for (const controller of controllers) controller.setBreakpointSource(value);
    });
    viewportSelect.addEventListener('change', () => {
      viewport = Number(viewportSelect.value);
      for (const controller of controllers) controller.update();
    });
  },
} satisfies Example;