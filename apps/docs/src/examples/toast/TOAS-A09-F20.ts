import { text, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A09-F20',
  title: 'Custom theme authoring and token export',
  description: 'Define a theme, check its contrast and export it.',
  expectedBehavior:
    'The theme applies through data-war-theme; the log shows its contrast checks and the CSS and JSON exports.',
  controls: [
    text('surface', 'Surface', '#fff8e1'),
    text('text', 'Text', '#3e2723'),
  ],
  code: "defineToastTheme('brand', { surface: '#fff8e1', 'on-surface': '#3e2723' });",
  run({ toast, button, log, region, values }) {
    button('Define and apply "brand"', async () => {
      const { defineToastTheme, validateToastTheme } =
        await import('@warlockcode/warui');
      const tokens = {
        surface: String(values.surface),
        'on-surface': String(values.text),
      };
      const { css, json } = defineToastTheme('brand', tokens);
      region.setAttribute('theme', 'brand');
      toast('Custom theme', { duration: 0 });
      log(css.trim());
      for (const check of validateToastTheme(tokens))
        log(
          `${check.pair}: ${check.ratio} ${check.passes ? 'passes AA' : 'fails AA'}`,
        );
      log(json.split('\n').slice(0, 6).join('\n'));
    });
  },
});
