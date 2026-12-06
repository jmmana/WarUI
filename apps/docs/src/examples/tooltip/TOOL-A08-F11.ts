import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { choice, demo } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A08-F11',
    title: 'Scoped theming and inheritance',
    description:
      'The nearest data-war-theme region wins, and a bubble portalled outside the region still follows the theme of its owner. TooltipThemeProvider writes only the tokens that changed.',
    expectedBehavior:
      'Set the region themes. Each tooltip follows its own region, including its portalled bubble.',
    controls: [
      choice('outer', 'Page region', 'light', ['light', 'dark']),
      choice('inner', 'Panel region', 'dark', [
        'light',
        'dark',
        'high-contrast',
      ]),
    ],
    render(target, { outer, inner }) {
      const { doc, stage, button, tip, output } = demo(target);
      stage.setAttribute('data-war-theme', outer === 'dark' ? 'dark' : 'light');
      const panel = doc.createElement('section');
      panel.setAttribute(
        'data-war-theme',
        inner === 'light' || inner === 'high-contrast' ? inner : 'dark',
      );
      panel.style.cssText =
        'padding:1rem; background: var(--war-color-surface); color: var(--war-color-on-surface)';
      stage.append(panel);
      const mount = doc.createElement('div');
      stage.append(mount);
      const tooltip = tip(
        button('Inside the panel'),
        {
          content: 'Portalled to the page, themed by the panel.',
          container: mount,
          open: true,
        },
        panel,
      );
      output(`Tooltip theme: ${tooltip.resolvedTheme}`);
    },
  },
  '<section data-war-theme="dark">\n  <button type="button">Inside the panel</button>\n</section>',
  [['container', '#portal-root']],
);
