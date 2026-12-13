import { accordionExample } from '../../lib/accordion-example.js';
import { choice, check } from '../../lib/element-example.js';
import { WarTheme } from '@warlockcode/warui';

export default accordionExample({
  id: 'ACCO-A08-F19',
  title: 'Custom named themes',
  expected:
    'Register partial CSS token maps that inherit from a base. Re-registering updates live instances; unregistering falls back to the base. Reserved names and circular inheritance are rejected.',
  controls: [
    { name: 'name', label: 'Theme name', type: 'text', default: 'corporate' },
    choice('base', 'Base theme', 'light', ['light', 'dark', 'high-contrast']),
    {
      name: 'tokens',
      label: 'Token map (JSON)',
      type: 'text',
      default: '{"--war-space-sm":"12px"}',
    },
    check('contrast', 'Opt-in development contrast check'),
  ],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.theme = 'light';
    accordion.items = [
      {
        id: 'theme',
        header: 'Brand theme',
        content: 'Unspecified tokens inherit from the selected base.',
      },
    ];
    button('Register and apply', () => {
      try {
        const input: unknown = JSON.parse(String(values.tokens));
        if (
          !input ||
          typeof input !== 'object' ||
          Array.isArray(input) ||
          Object.values(input).some((value) => typeof value !== 'string')
        )
          throw new TypeError('Use a string-to-string token map');
        WarTheme.register(String(values.name), {
          extends: String(values.base),
          tokens: input as Record<string, string>,
          checkContrast: Boolean(values.contrast),
        });
        accordion.theme = String(values.name);
        select.replaceChildren(
          ...WarTheme.names().map((name) => option(name)),
        );
        select.value = accordion.theme;
        log(
          `Registered ${accordion.theme}; contrast checks require WarUI development mode.`,
        );
      } catch (error) {
        log(String(error));
      }
    });
    const select = document.createElement('select');
    select.setAttribute('aria-label', 'Registered themes');
    select.append(...WarTheme.names().map((name) => option(name)));
    select.addEventListener('change', () => {
      accordion.theme = select.value;
    });
    accordion.before(select);
    button('Unregister', () => {
      WarTheme.unregister(String(values.name));
      log(`Fallback: ${accordion.theme}`);
    });
    accordion.addEventListener('themeChange', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
  },
});

function option(name: string): HTMLOptionElement {
  const element = document.createElement('option');
  element.value = name;
  element.textContent = name;
  return element;
}
