import { check, choice, part, resultDemo } from './result-page-example.js';

const base = {
  status: 'success',
  heading: 'Theme preview',
  subtitle: 'Tokens, parts and presets.',
  code: 'T-1',
  actions: [
    { label: 'Primary' },
    { label: 'Secondary' },
    { label: 'Ghost', variant: 'ghost' },
  ],
};

export const f01 = resultDemo({
  id: 'RESU-A06-F01',
  title: '--war-resu-* tokens',
  expected: 'Overriding the tokens restyles only this instance.',
  props: base,
  controls: [check('brand', 'Apply brand tokens', true)],
  setup({ element, values }) {
    if (values.brand !== true) return;
    for (const [name, value] of Object.entries({
      '--war-resu-success-color': 'var(--war-color-primary)',
      '--war-resu-action-radius': '2rem',
      '--war-resu-heading-size': '2rem',
      '--war-resu-padding': '1rem',
    }))
      element.style.setProperty(name, value);
  },
});

export const f02 = resultDemo({
  id: 'RESU-A06-F02',
  title: 'Auto, light, dark and high-contrast themes',
  expected:
    'Each theme repaints this instance; auto follows the system color scheme live.',
  props: base,
  controls: [
    choice('theme', 'Theme', 'dark', [
      'auto',
      'light',
      'dark',
      'high-contrast',
    ]),
  ],
  from: (values) => ({ theme: String(values.theme) }),
});

export const f03 = resultDemo({
  id: 'RESU-A06-F03',
  title: 'Density presets',
  expected: 'Density changes padding, spacing and icon size.',
  props: base,
  controls: [
    choice('density', 'Density', 'compact', [
      'compact',
      'comfortable',
      'spacious',
    ]),
  ],
  from: (values) => ({ density: String(values.density) as 'compact' }),
});

const sheet = (doc: Document, target: HTMLElement, css: string) => {
  const style = doc.createElement('style');
  style.textContent = css;
  target.prepend(style);
};

export const f04 = resultDemo({
  id: 'RESU-A06-F04',
  title: 'Shadow parts',
  expected: '::part() rules from the page restyle heading, code and actions.',
  props: base,
  setup({ element, doc, target }) {
    element.id = 'resu-parts';
    sheet(
      doc,
      target,
      '#resu-parts::part(heading){text-transform:uppercase}#resu-parts::part(code){border-style:dashed}#resu-parts::part(action){border-radius:0}',
    );
  },
});

export const f05 = resultDemo({
  id: 'RESU-A06-F05',
  title: 'Style encapsulation',
  expected:
    'Aggressive page rules for button, p and .heading change the host button but nothing inside the result.',
  props: base,
  setup({ element, doc, target, button, log }) {
    sheet(
      doc,
      target,
      '.resu-host button,.resu-host p,.resu-host .heading{letter-spacing:.4em}',
    );
    target.classList.add('resu-host');
    const outside = button('Host button', () => {});
    const spacing = (node: Element) =>
      doc.defaultView!.getComputedStyle(node).letterSpacing;
    log(
      `host button: ${spacing(outside)}; inside: ${spacing(part(element, 'action'))}`,
    );
  },
});

export const f06 = resultDemo({
  id: 'RESU-A06-F06',
  title: 'Status colors',
  expected: 'Each status takes its own theme color for icon and badge.',
  props: { ...base, actions: [] },
  setup({ element, doc, target }) {
    element.status = 'success';
    for (const status of ['error', 'warning', 'info']) {
      const page = doc.createElement('war-result-page');
      page.status = status as 'info';
      page.heading = status;
      page.code = status.toUpperCase();
      page.layout = 'compact';
      target.append(page);
    }
  },
});

export const f07 = resultDemo({
  id: 'RESU-A06-F07',
  title: 'Plain, card and banner surfaces',
  expected: 'Only the surface treatment changes between variants.',
  props: base,
  controls: [choice('variant', 'Variant', 'card', ['plain', 'card', 'banner'])],
  from: (values) => ({ variant: String(values.variant) }),
});

export const f08 = resultDemo({
  id: 'RESU-A06-F08',
  title: 'Icon size',
  expected: 'The icon follows the preset or any CSS length.',
  props: base,
  controls: [
    choice('iconSize', 'Icon size', 'xl', ['sm', 'md', 'lg', 'xl', '9rem']),
  ],
  from: (values) => ({ iconSize: String(values.iconSize) }),
});

export const f09 = resultDemo({
  id: 'RESU-A06-F09',
  title: 'Action emphasis',
  expected: 'The chosen variant restyles the first button.',
  props: base,
  controls: [
    choice('emphasis', 'First action', 'ghost', [
      'primary',
      'secondary',
      'ghost',
    ]),
  ],
  from: (values) => ({
    actions: [
      { label: 'Chosen', variant: values.emphasis },
      { label: 'Other' },
    ],
  }),
});

export const f10 = resultDemo({
  id: 'RESU-A06-F10',
  title: 'Print colors and sharpness',
  expected:
    'Print the page (Ctrl or Cmd+P): buttons disappear, the card loses its shadow and the vector icon stays sharp.',
  props: { ...base, variant: 'card', details: 'Printed even when collapsed.' },
  setup({ button, doc }) {
    button('Print page', () => doc.defaultView!.print());
  },
});

export const f11 = resultDemo({
  id: 'RESU-A06-F11',
  title: 'Monospace diagnostics',
  expected: 'Badge and details use the mono font token.',
  props: {
    status: 'error',
    heading: 'Query failed',
    code: 'SQL-102',
    detailsExpanded: true,
    details: 'SELECT *\n  FROM orders\n WHERE id = ?',
  },
  controls: [check('serif', 'Override --war-resu-mono-font')],
  setup({ element, values }) {
    if (values.serif === true)
      element.style.setProperty('--war-resu-mono-font', 'Courier, monospace');
  },
});

export const f12 = resultDemo({
  id: 'RESU-A06-F12',
  title: 'Unstyled mode',
  expected:
    'With unstyled on, built-in visuals are gone and your ::part rules are the only styling; behavior still works.',
  props: base,
  controls: [check('unstyled', 'Unstyled', true)],
  from: (values) => ({ unstyled: values.unstyled === true }),
});
