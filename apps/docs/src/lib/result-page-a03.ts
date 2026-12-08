import { check, choice, part, resultDemo } from './result-page-example.js';

const base = {
  status: 'success',
  heading: 'Settings saved',
  subtitle: 'Your changes apply to every project in this workspace.',
  actions: [{ label: 'Continue' }, { label: 'Undo' }],
};

const frame = (element: HTMLElement, css: string) => {
  const box = element.ownerDocument.createElement('div');
  box.style.cssText = css;
  element.replaceWith(box);
  box.append(element);
  return box;
};

export const f01 = resultDemo({
  id: 'RESU-A03-F01',
  title: 'Centered or compact layout',
  expected: 'Compact shrinks the icon, the title and the padding.',
  props: base,
  controls: [choice('layout', 'Layout', 'compact', ['centered', 'compact'])],
  from: (values) => ({ layout: String(values.layout) as 'compact' }),
});

export const f02 = resultDemo({
  id: 'RESU-A03-F02',
  title: 'Full-page centering',
  expected:
    'With full page on, the result is centered vertically in the full viewport height (set here to 28rem).',
  props: base,
  controls: [check('fullPage', 'Full page', true)],
  from: (values) => ({ fullPage: values.fullPage === true }),
  setup({ element }) {
    element.style.setProperty('--war-resu-full-height', '28rem');
  },
});

export const f03 = resultDemo({
  id: 'RESU-A03-F03',
  title: 'Reading measure',
  expected: 'Long text wraps at the chosen maximum width.',
  props: {
    heading: 'Your import is being processed in the background',
    subtitle:
      'Large files can take several minutes. You can leave this page; we keep working and send a notification when every row has been validated.',
  },
  controls: [
    choice('maxWidth', 'Max width', '24rem', ['18rem', '24rem', '40rem']),
  ],
  from: (values) => ({ maxWidth: String(values.maxWidth) }),
});

export const f04 = resultDemo({
  id: 'RESU-A03-F04',
  title: 'No overflow at 320px',
  expected:
    'The log reports that content width does not exceed the 320px container, even with a long code.',
  props: {
    ...base,
    code: 'TRACE-9f8c2b7a6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a',
    meta: [{ label: 'Request', value: 'req_0123456789012345678901234567' }],
  },
  setup({ element, log }) {
    const box = frame(element, 'inline-size:320px;overflow:auto');
    log(`scrollWidth ${box.scrollWidth} <= clientWidth ${box.clientWidth}`);
  },
});

export const f05 = resultDemo({
  id: 'RESU-A03-F05',
  title: 'Stacked actions in narrow containers',
  expected:
    'Below 30rem of container width the buttons stack; above it they sit in a row.',
  props: base,
  controls: [choice('width', 'Container width', '20rem', ['20rem', '40rem'])],
  setup({ element, values }) {
    frame(element, `inline-size:${String(values.width)};max-inline-size:100%`);
  },
});

export const f06 = resultDemo({
  id: 'RESU-A03-F06',
  title: 'Inside a dialog',
  expected:
    'The result fits a native modal dialog and its action closes the dialog.',
  props: { ...base, layout: 'compact', actions: [{ label: 'Close' }] },
  setup({ element, doc, button }) {
    const dialog = frame(element, '');
    const host = doc.createElement('dialog');
    host.style.inlineSize = 'min(28rem, 90vw)';
    dialog.replaceWith(host);
    host.append(element);
    button('Open dialog', () => host.showModal());
    element.addEventListener('war-action', () => host.close());
  },
});

export const f07 = resultDemo({
  id: 'RESU-A03-F07',
  title: 'Flex and grid parents',
  expected: 'The result fills its flex item or grid cell without overflowing.',
  props: { ...base, variant: 'card', layout: 'compact' },
  controls: [choice('parent', 'Parent', 'grid', ['grid', 'flex'])],
  setup({ element, doc, values }) {
    const box = frame(
      element,
      values.parent === 'grid'
        ? 'display:grid;grid-template-columns:8rem minmax(0,1fr);gap:1rem'
        : 'display:flex;gap:1rem',
    );
    const aside = doc.createElement('aside');
    aside.textContent = 'Sidebar';
    aside.style.flex = '0 0 8rem';
    box.prepend(aside);
  },
});

export const f08 = resultDemo({
  id: 'RESU-A03-F08',
  title: 'Custom gap',
  expected: 'The space between every block follows the gap property.',
  props: base,
  controls: [choice('gap', 'Gap', '1.5rem', ['0.25rem', '0.75rem', '1.5rem'])],
  from: (values) => ({ gap: String(values.gap) }),
});

export const f09 = resultDemo({
  id: 'RESU-A03-F09',
  title: 'No ResizeObserver needed',
  expected:
    'A second result mounts while ResizeObserver is removed: the layout uses CSS container queries.',
  props: base,
  setup({ doc, target, button, log }) {
    button('Mount without ResizeObserver', async () => {
      const view = doc.defaultView!;
      const original = view.ResizeObserver;
      Reflect.deleteProperty(view, 'ResizeObserver');
      try {
        const page = doc.createElement('war-result-page');
        page.preset = 'offline';
        target.append(page);
        await page.updateComplete;
        log(
          `ResizeObserver: ${typeof view.ResizeObserver}; title: ${part(page, 'heading').textContent!.trim()}`,
        );
      } finally {
        view.ResizeObserver = original;
      }
    });
  },
});

export const f10 = resultDemo({
  id: 'RESU-A03-F10',
  title: 'Inside a scrolling panel',
  expected:
    'The panel scrolls the whole result, and long details scroll inside their own box.',
  props: {
    ...base,
    detailsExpanded: true,
    details: Array.from({ length: 40 }, (_, i) => `line ${i + 1}`).join('\n'),
  },
  setup({ element }) {
    frame(element, 'block-size:16rem;overflow:auto;border:1px solid');
  },
});

export const f11 = resultDemo({
  id: 'RESU-A03-F11',
  title: 'Stable layout across changes',
  expected:
    'Changing status or opening details moves neither the title nor the actions: the logged shift is 0px.',
  props: { ...base, details: 'request-id: 12\nnode: eu-1' },
  setup({ element, button, log }) {
    const tops = () =>
      ['heading', 'actions'].map(
        (name) =>
          part(element, name).getBoundingClientRect().top -
          element.getBoundingClientRect().top,
      );
    const measure = (change: () => void) => async () => {
      const before = tops();
      change();
      await element.updateComplete;
      const shift = tops().map((top, i) => Math.round(top - before[i]!));
      log(`shift of title and actions: ${shift.join('px, ')}px`);
    };
    button(
      'Toggle details',
      measure(() => element.toggleDetails()),
    );
    button(
      'Switch status',
      measure(() => {
        element.status =
          element.resolvedStatus === 'success' ? 'error' : 'success';
      }),
    );
  },
});

export const f12 = resultDemo({
  id: 'RESU-A03-F12',
  title: 'Print layout',
  expected:
    'Print opens the browser print preview of this result alone: buttons are omitted and details are expanded; the SVG icon stays sharp at any pixel density.',
  props: { ...base, code: 'INV-204', details: 'Paid with card ending 4242' },
  setup({ element, doc, button }) {
    button('Print this result', () => {
      const iframe = doc.createElement('iframe');
      iframe.style.cssText = 'position:fixed;inset:0;opacity:0;z-index:-1';
      doc.body.append(iframe);
      const view = iframe.contentWindow!;
      const clone = doc.createElement('war-result-page');
      for (const attribute of element.attributes)
        clone.setAttribute(attribute.name, attribute.value);
      clone.heading = element.heading;
      clone.subtitle = element.subtitle;
      clone.code = element.code;
      clone.details = element.details;
      view.document.body.append(view.document.adoptNode(clone));
      view.addEventListener('afterprint', () => iframe.remove());
      void clone.updateComplete.then(() => view.print());
    });
  },
});
