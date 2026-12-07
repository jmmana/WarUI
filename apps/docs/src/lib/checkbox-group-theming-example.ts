import {
  checkboxGroupArea,
  type CheckboxGroupDemo,
  type CheckboxGroupDemoContext,
} from './checkbox-group-demo.js';

type Setup = (context: CheckboxGroupDemoContext) => void | Promise<void>;
const demo = (
  title: string,
  description: string,
  api: string,
  setup: Setup,
): CheckboxGroupDemo => ({ title, description, api, setup });

const demos = [
  demo(
    'Design tokens',
    'Override named tokens on one element without extra specificity.',
    '--war-cbg-*',
    ({ group, button }) => {
      button('Change spacing and radius', () => {
        group.style.setProperty('--war-cbg-gap', '1.25rem');
        group.style.setProperty('--war-cbg-radius', '0');
      });
    },
  ),
  demo(
    'Light, dark and auto themes',
    'Switch themes at run time or follow the system.',
    'theme',
    ({ group, button }) => {
      group.theme = 'auto';
      for (const theme of ['light', 'dark', 'auto'] as const)
        button(theme, () => void (group.theme = theme));
    },
  ),
  demo(
    'High-contrast theme',
    'Strong borders, thick focus ring and an underline cue on checked options.',
    'theme="high-contrast"',
    ({ group }) => void (group.theme = 'high-contrast'),
  ),
  demo(
    'Density and sizes',
    'Compact, comfortable and spacious density combine with the size scale.',
    'density, size',
    ({ group, button }) => {
      for (const density of ['compact', 'comfortable', 'spacious'] as const)
        button(density, () => void (group.density = density));
    },
  ),
  demo(
    'Exposed parts',
    'Style one piece from the page with ::part().',
    '::part()',
    async ({ target, group }) => {
      const { CHECKBOX_GROUP_PARTS } = await import('@warlockcode/warui');
      group.id = 'parts-demo';
      const style = target.ownerDocument.createElement('style');
      style.textContent =
        '#parts-demo::part(legend) { text-transform: uppercase; }';
      const list = target.ownerDocument.createElement('p');
      list.textContent = `Parts: ${CHECKBOX_GROUP_PARTS.join(', ')}`;
      target.append(style, list);
    },
  ),
  demo(
    'State attributes',
    'Style selection, loading and empty states from attributes.',
    'data-selection, data-loading, data-empty',
    ({ group, button, say }) => {
      button('Select all and read state', async () => {
        group.selectAll();
        await group.updateComplete;
        say(`data-selection="${group.getAttribute('data-selection')}"`);
      });
    },
  ),
  demo(
    'Brand theming kit',
    'Generate tokens from brand values and check contrast.',
    'createCheckboxGroupTheme()',
    async ({ group, say }) => {
      const { createCheckboxGroupTheme } = await import('@warlockcode/warui');
      const theme = createCheckboxGroupTheme({
        accent: 'Highlight',
        surface: 'Canvas',
        color: 'CanvasText',
        radius: '1rem',
      });
      for (const [name, value] of Object.entries(theme.tokens))
        group.style.setProperty(name, value);
      say(theme.css);
    },
  ),
  demo(
    'Palettes',
    'Categorical, sequential and diverging swatches built from theme tokens.',
    'palette',
    ({ group, button }) => {
      group.palette = 'categorical';
      group.defaultValue = ['email', 'security', 'research'];
      for (const palette of ['categorical', 'sequential', 'diverging'] as const)
        button(palette, () => void (group.palette = palette));
    },
  ),
  demo(
    'Typography and numbers',
    'Set font roles and keep counts in tabular figures.',
    '--war-cbg-font-family, --war-cbg-numeric',
    ({ group }) => {
      group.counts = true;
      group.style.setProperty('--war-cbg-font-family', 'serif');
      group.style.setProperty('--war-cbg-label-weight', '600');
    },
  ),
  demo(
    'Custom slots',
    'Add header and footer markup and content next to one option.',
    'slot="header", slot="footer", slot="option-{value}"',
    ({ group }) => {
      for (const [slot, text] of [
        ['header', 'Choose what we send you'],
        ['footer', 'You can change this later'],
        ['option-security', 'Recommended'],
      ] as const) {
        const node = group.ownerDocument.createElement('small');
        node.slot = slot;
        node.textContent = text;
        group.append(node);
      }
    },
  ),
  demo(
    'Scoped theming',
    'A dark panel themes the groups inside it.',
    'data-war-theme',
    ({ group, target }) => {
      const panel = target.ownerDocument.createElement('div');
      panel.dataset.warTheme = 'dark';
      group.replaceWith(panel);
      panel.append(group);
    },
  ),
  demo(
    'Token export',
    'Export tokens as CSS text; layout is applied without inline style markup.',
    'exportCheckboxGroupTokens()',
    async ({ say, group }) => {
      const { exportCheckboxGroupTokens } = await import('@warlockcode/warui');
      group.columns = 2;
      say(exportCheckboxGroupTokens());
    },
  ),
];

export const checkboxGroupThemingExample = checkboxGroupArea('A06', demos);
