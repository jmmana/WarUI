import {
  FAB_PARTS,
  FAB_TOKENS,
  createFabTheme,
  exportFabTokens,
} from '@warlockcode/warui';
import { check, choice } from './element-example.js';
import { DIAL, type FabFeature } from './fab-feature-example.js';

export const FAB_A06: Record<string, FabFeature> = {
  F01: {
    title: 'Design tokens',
    description:
      'Colour, radius, size, type and spacing come from --war-* tokens set on the page, a wrapper or one element, with no extra specificity.',
    expected:
      'The wrapper sets the colours; the second FAB overrides only its radius. Invalid values keep the default.',
    controls: [
      choice('radius', 'Radius', '12px', ['12px', '4px', '999px', 'nonsense']),
    ],
    source: { style: '--war-fab-radius: 12px' },
    render(demo, values) {
      demo.frame.style.setProperty(
        '--war-fab-background',
        'var(--war-color-secondary)',
      );
      demo.frame.style.setProperty(
        '--war-fab-foreground',
        'var(--war-color-on-secondary)',
      );
      demo.mount();
      demo.mount().style.setProperty('--war-fab-radius', String(values.radius));
      demo.log(FAB_TOKENS.map((token) => token.name).join('\n'));
    },
  },
  F02: {
    title: 'Light, dark and auto themes',
    description:
      'theme forces light or dark; auto follows the nearest data-war-theme region, then the system, and updates live.',
    expected:
      'Switch the region: the auto FAB follows while the fixed ones keep their theme.',
    source: { theme: 'auto' },
    render(demo) {
      demo.frame.setAttribute('data-war-theme', 'light');
      for (const theme of ['auto', 'light', 'dark'])
        demo.mount({ theme, label: theme, extended: true });
      demo.button('Switch region theme', () => {
        const next =
          demo.frame.getAttribute('data-war-theme') === 'dark'
            ? 'light'
            : 'dark';
        demo.frame.setAttribute('data-war-theme', next);
        demo.log(`region: ${next}`);
      });
    },
  },
  F03: {
    title: 'High-contrast theme',
    description:
      'theme="high-contrast" is an app setting independent of the system: stronger colours, 3px borders and a thicker focus ring.',
    expected:
      'The high-contrast FAB and its actions have heavy borders; Tab shows the thick ring.',
    controls: [check('on', 'High contrast', true)],
    source: { theme: 'high-contrast' },
    render(demo, values) {
      demo.mount(
        { open: true, ...(values.on ? { theme: 'high-contrast' } : {}) },
        { actions: DIAL },
      );
    },
  },
  F04: {
    title: 'Density and size scales',
    description:
      'density changes dial spacing and label padding, size changes the button; density is inherited from data-war-density. Touch targets stay safe.',
    expected: 'Pick a density and see spacing change at every size.',
    controls: [
      choice('density', 'Density', 'comfortable', [
        'compact',
        'comfortable',
        'spacious',
      ]),
    ],
    source: { density: 'compact', size: 'md' },
    render(demo, values) {
      demo.frame.setAttribute('data-war-density', String(values.density));
      for (const size of ['sm', 'md', 'lg'])
        demo.mount(
          { size, open: true, label: size },
          { actions: DIAL.slice(0, 2) },
        );
    },
  },
  F05: {
    title: 'Exposed parts',
    description:
      'The button is ::part(base); label, icon, actions, action, backdrop and more are stable parts you can style from the page.',
    expected:
      'The page style sheet restyles the button, its label and the actions without touching internals.',
    source: { class: 'brand' },
    code: '// CSS: .brand::part(base) { border-width: 3px } .brand::part(action) { border-radius: 8px }',
    render(demo) {
      const style = demo.node(
        'style',
        'war-fab.fab-parts::part(base){border-width:4px;border-style:double}war-fab.fab-parts::part(action){border-radius:8px}war-fab.fab-parts::part(action-label){text-transform:uppercase}',
      );
      demo.frame.append(style);
      demo.mount(
        { class: 'fab-parts', open: true, extended: true },
        { actions: DIAL },
      );
      demo.log(FAB_PARTS.join(', '));
    },
  },
  F06: {
    title: 'State attributes for styling',
    description:
      'data-state on the element (and :state() where supported) lists open, hovered, focused, selected, disabled, loading, error and empty.',
    expected: 'Interact and watch data-state change.',
    source: {},
    code: '// CSS: war-fab[data-state~="open"] { filter: saturate(1.4) }',
    render(demo) {
      const fab = demo.mount({}, { actions: DIAL });
      new MutationObserver(() =>
        demo.log(`data-state="${fab.dataset.state}"`),
      ).observe(fab, { attributes: true, attributeFilter: ['data-state'] });
      demo.button('Toggle loading', () => (fab.loading = !fab.loading));
      demo.button('Toggle active', () => (fab.active = !fab.active));
    },
  },
  F07: {
    title: 'Brand theming kit',
    description:
      'createFabTheme builds all tokens from a brand colour, radius and font, and checks contrast.',
    expected:
      'Pick a colour: the FAB is restyled and the contrast results are listed.',
    controls: [
      choice('brand', 'Brand colour', '#7c3aed', [
        '#7c3aed',
        '#0f766e',
        '#b91c1c',
        '#fde047',
      ]),
    ],
    source: {},
    code: "const theme = createFabTheme({ color: '#7c3aed', radius: '12px' });\nstyle.textContent = theme.css('.brand');",
    render(demo, values) {
      const theme = createFabTheme({
        color: String(values.brand),
        radius: '12px',
      });
      for (const [name, value] of Object.entries(theme.tokens))
        demo.frame.style.setProperty(name, value);
      demo.mount({ extended: true }, { actions: DIAL });
      demo.log(
        theme.contrast
          .map(
            (row) =>
              `${row.name}: ${row.ratio}:1 ${row.pass ? 'pass' : 'FAIL'}`,
          )
          .join('\n'),
      );
    },
  },
  F08: {
    title: 'Colour scales and categorical palettes',
    description:
      'palette colours the actions with a categorical (okabe-ito), sequential (blues) or diverging (orange-blue) palette (or your own list), choosing readable text for each. Labels still identify every action.',
    expected: 'Each action takes the next palette colour with legible text.',
    controls: [
      choice('palette', 'Palette', 'okabe-ito', [
        'okabe-ito',
        'blues',
        'orange-blue',
        'none',
      ]),
    ],
    source: { palette: 'okabe-ito' },
    render(demo, values) {
      demo.mount(
        { open: true, palette: String(values.palette) },
        { actions: DIAL },
      );
    },
  },
  F09: {
    title: 'Typography and number styling',
    description:
      '--war-fab-font-family and font-scale control labels and tooltips; figures are tabular so counts do not shift.',
    expected: 'Change the scale: labels grow and stay clear of the button.',
    controls: [
      choice('scale', 'Font scale', '1.25', ['0.75', '1', '1.25', '2']),
    ],
    source: { 'font-scale': 1.25 },
    render(demo, values) {
      demo.mount(
        {
          open: true,
          extended: true,
          'font-scale': String(values.scale),
          label: 'Send 1,111',
        },
        { actions: DIAL },
      );
    },
  },
  F10: {
    title: 'Custom templates and slots',
    description:
      'slot="icon", slot="label" and slot="tooltip" replace the visuals while behaviour and the accessible name stay.',
    expected:
      'The label and tooltip use custom markup; empty slots would show the defaults.',
    source: { extended: true, tooltip: 'Compose' },
    render(demo) {
      const fab = demo.mount({
        extended: true,
        tooltip: 'Compose',
        'tooltip-delay': 0,
      });
      const label = demo.node('span', '', { slot: 'label' });
      label.append('Compose ', demo.node('kbd', 'C'));
      const tip = demo.node('span', '', { slot: 'tooltip' });
      tip.append(demo.node('strong', 'New message'), ' to anyone');
      fab.append(label, tip);
    },
  },
  F11: {
    title: 'Scoped theming and inheritance',
    description:
      'Any region can theme its FABs, nested regions override it and the dial inherits from its owner.',
    expected:
      'The card is dark, the nested box is light again, and only the tokens you set change.',
    source: { theme: 'auto' },
    render(demo) {
      const card = demo.node('div', '', { 'data-war-theme': 'dark' });
      card.style.cssText =
        'display:flex;gap:24px;padding:24px;align-items:flex-end;border:1px dashed currentColor;';
      const nested = demo.node('div', '', { 'data-war-theme': 'light' });
      nested.style.cssText = 'padding:12px;border:1px dashed currentColor;';
      demo.frame.append(card);
      const outer = demo.mount(
        { theme: 'auto', open: true },
        { actions: DIAL.slice(0, 2) },
      );
      const inner = demo.mount({ theme: 'auto', label: 'Nested' });
      nested.append(inner);
      card.append(outer, nested);
    },
  },
  F12: {
    title: 'Token export and strict style policies',
    description:
      'exportFabTokens() returns every token as CSS. The FAB uses constructed style sheets and CSSOM writes, never style attribute text, so strict style policies keep working.',
    expected: 'Pick a theme and read the exported CSS.',
    controls: [
      choice('theme', 'Theme', 'light', ['light', 'dark', 'high-contrast']),
    ],
    source: {},
    code: "const css = exportFabTokens('dark', '.app');",
    render(demo, values) {
      const theme = String(values.theme) as 'light' | 'dark' | 'high-contrast';
      demo.mount({ theme });
      demo.log(exportFabTokens(theme, ':root'));
    },
  },
};
