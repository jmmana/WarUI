import {
  check,
  choice,
  releases,
  timeline,
  watch,
} from './timeline-example.js';

export const f01 = timeline({
  id: 'TIMEL-A08-F01',
  title: 'Design tokens',
  expected: 'Tokens change spacing, markers, lines and radius.',
  controls: [
    choice('gap', 'Gap', '1.5rem', ['0.25rem', '0.75rem', '1.5rem']),
    choice('marker', 'Marker size', '1.5rem', ['0.875rem', '1.5rem']),
    check('tint', 'Tinted lines', true),
  ],
  setup({ element, values }) {
    element.style.setProperty('--war-timeline-gap', String(values.gap));
    element.style.setProperty(
      '--war-timeline-marker-size',
      String(values.marker),
    );
    if (values.tint) {
      element.style.setProperty(
        '--war-timeline-line-color',
        'var(--war-color-primary)',
      );
      element.style.setProperty('--war-timeline-radius', '0');
    }
  },
});

export const f02 = timeline({
  id: 'TIMEL-A08-F02',
  title: 'Light, dark and auto themes',
  expected: 'auto follows the page, system the OS, light and dark force.',
  controls: [
    choice('theme', 'Theme', 'dark', ['auto', 'system', 'light', 'dark']),
  ],
  from: (v) => ({ theme: v.theme }),
});

export const f03 = timeline({
  id: 'TIMEL-A08-F03',
  title: 'High-contrast theme',
  expected: 'The high-contrast tokens are applied.',
  controls: [
    choice('theme', 'Theme', 'high-contrast', ['light', 'high-contrast']),
  ],
  from: (v) => ({ theme: v.theme }),
});

export const f04 = timeline({
  id: 'TIMEL-A08-F04',
  title: 'Density and size scales',
  expected: 'Density changes spacing; size changes text.',
  controls: [
    choice('density', 'Density', 'compact', [
      'compact',
      'comfortable',
      'spacious',
    ]),
    choice('size', 'Size', 'md', ['sm', 'md', 'lg']),
  ],
  from: (v) => ({ density: v.density, size: v.size }),
});

export const f05 = timeline({
  id: 'TIMEL-A08-F05',
  title: 'Exposed parts',
  expected: '::part rules restyle event, marker, connector and title.',
  controls: [check('apply', 'Apply parts', true)],
  setup({ element, doc, target, values }) {
    element.classList.add('parts-demo');
    const style = doc.createElement('style');
    if (values.apply)
      style.textContent = `.parts-demo::part(event){border-radius:1.5rem}.parts-demo::part(marker){background:var(--war-color-danger)}.parts-demo::part(connector){background:var(--war-color-success)}.parts-demo::part(title){text-transform:uppercase}`;
    target.append(style);
  },
});

export const f06 = timeline({
  id: 'TIMEL-A08-F06',
  title: 'State attributes for styling',
  expected: 'data-state mirrors element and event states.',
  controls: [choice('state', 'State', 'ready', ['ready', 'loading', 'empty'])],
  from: (v) => ({
    loading: v.state === 'loading',
    events: v.state === 'ready' ? releases : [],
    value: 'beta',
  }),
  setup: (c) =>
    void watch(
      c,
      'Attributes',
      () =>
        `host data-state=${c.element.dataset['state']}; beta data-state="${c.element.shadowRoot!.querySelector('[data-id="beta"]')?.getAttribute('data-state') ?? ''}"`,
    ),
});

export const f07 = timeline({
  id: 'TIMEL-A08-F07',
  title: 'Brand theming kit',
  expected: 'One brand colour generates the primary tokens.',
  props: { value: 'beta' },
  controls: [
    choice('brand', 'Brand', '#7c3aed', ['#7c3aed', '#0f766e', '#b91c1c']),
  ],
  from: (v) => ({ brand: v.brand }),
});

export const f08 = timeline({
  id: 'TIMEL-A08-F08',
  title: 'Colour scales and categorical palettes',
  expected: 'A palette colours by type; a scale colours by value.',
  controls: [choice('mode', 'Mode', 'palette', ['palette', 'scale'])],
  from: (v) =>
    v.mode === 'palette'
      ? {
          palette: [
            'var(--war-color-primary)',
            'var(--war-color-success)',
            'var(--war-color-warning)',
            'var(--war-color-danger)',
          ],
        }
      : {
          colorScale: (e: { start?: unknown }) =>
            String(e.start) < '2026-03-01'
              ? 'var(--war-color-info)'
              : 'var(--war-color-danger)',
        },
});

export const f09 = timeline({
  id: 'TIMEL-A08-F09',
  title: 'Typography and number styling',
  expected: 'Font tokens scale text; digits stay tabular.',
  controls: [
    choice('scale', 'Font scale', '1.2', ['0.85', '1', '1.2']),
    check('serif', 'Serif', true),
  ],
  setup({ element, values }) {
    element.style.setProperty(
      '--war-timeline-font-scale',
      String(values.scale),
    );
    if (values.serif)
      element.style.setProperty('--war-timeline-font-family', 'serif');
  },
});

export const f10 = timeline({
  id: 'TIMEL-A08-F10',
  title: 'Custom templates and slots',
  expected: 'A template draws cards; a slot replaces the empty state.',
  controls: [choice('mode', 'Mode', 'template', ['template', 'empty slot'])],
  markup:
    '<strong slot="empty">Nothing scheduled. Add your first event.</strong>',
  from: (v) =>
    v.mode === 'template'
      ? {
          template: (e: { title?: string; group?: string }) =>
            `${e.group}: ${e.title}`,
        }
      : { events: [] },
});

export const f11 = timeline({
  id: 'TIMEL-A08-F11',
  title: 'Scoped theming and inheritance',
  expected: 'Tokens set on a wrapper apply only inside it.',
  controls: [check('scoped', 'Scoped tokens', true)],
  props: { variant: 'compact' },
  setup({ element, doc, target, values, add }) {
    const box = doc.createElement('div');
    if (values.scoped)
      box.style.setProperty('--war-color-primary', 'var(--war-color-danger)');
    box.append(element);
    target.append(box);
    add({ variant: 'compact' });
  },
});

export const f12 = timeline({
  id: 'TIMEL-A08-F12',
  title: 'Token export and strict style policies',
  expected: 'Tokens export as an object; no style or script tags are injected.',
  setup: (c) =>
    void watch(c, 'Tokens', () => {
      const root = c.element.shadowRoot!;
      return `${JSON.stringify(c.element.exportTokens())}\n<style> ${root.querySelectorAll('style').length}, <script> ${root.querySelectorAll('script').length}`;
    }),
});
