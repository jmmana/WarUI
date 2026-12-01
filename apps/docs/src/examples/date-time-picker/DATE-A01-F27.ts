import { pickerExample } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A01-F27',
  title: 'Controlled/uncontrolled switch diagnostics',
  description:
    'Switching between value and defaultValue after mount logs one development warning per direction, with the component id and a fix hint.',
  expectedBehavior:
    'Setting value on an uncontrolled picker warns once ("uncontrolled to controlled") and the picker adopts controlled mode. Setting value to undefined on a controlled picker warns once the other way. Warnings include the component id and a "Fix:" hint, and are off with dev-warnings disabled or in production builds.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'devWarnings',
      type: 'boolean',
      description:
        'Log development warnings (default true; always off in production).',
    },
  ],
  attributes: [['dev-warnings', true]],
  props: () => ({ defaultValue: '2024-03-15T10:30:00Z' }),
  setup(h) {
    const original = console.warn;
    console.warn = (...args: unknown[]) => {
      h.log(`warning: ${args.map(String).join(' ')}`);
      original(...args);
    };
    h.button('Set value (uncontrolled → controlled)', () => {
      h.el.value = new Date('2024-06-01T00:00:00Z');
    });
    h.button('Set value to undefined (controlled → uncontrolled)', () => {
      h.el.value = undefined;
    });
  },
});
