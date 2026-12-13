import { accordionExample } from '../../lib/accordion-example.js';
import { choice, check } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A08-F15',
  title: 'Automatic system theme',
  expected:
    'Auto follows system scheme and optional high contrast live. Explicit themes override OS changes. Emulate prefers-color-scheme and prefers-contrast in browser DevTools.',
  controls: [
    choice('theme', 'Theme', 'auto', [
      'auto',
      'light',
      'dark',
      'high-contrast',
    ]),
    check('contrast', 'Map increased contrast to high-contrast', true),
  ],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.theme = String(values.theme);
    accordion.contrastMapping = Boolean(values.contrast);
    accordion.items = [
      {
        id: 'system',
        header: 'System preferences',
        content: 'Change OS preferences or use the DevTools rendering panel.',
      },
    ];
    accordion.addEventListener('themeChange', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
    void accordion.updateComplete.then(() =>
      log(`Resolved theme: ${accordion.resolvedTheme}`),
    );
    button('Read resolved theme', () => log(accordion.resolvedTheme));
  },
});
