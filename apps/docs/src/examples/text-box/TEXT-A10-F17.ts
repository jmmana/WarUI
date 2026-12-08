import { toolingExample } from '../../lib/tooling-example.js';

export default toolingExample({
  featureId: 'TEXT-A10-F17',
  title: 'Keyboard, caret and selection semantics in RTL and bidi text',
  description:
    'The caret follows the native bidi rules; offsets are in logical (typing) order.',
  tag: 'war-text-box',
  markup:
    '<war-text-box label="Mixed text" dir="rtl" value="שלום WarUI 2026"></war-text-box>',
  code: "textBox.shadowRoot.querySelector('input').selectionStart;",
  setup: (element) => {
    (element as HTMLElement & { value: string }).value = 'שלום WarUI 2026';
  },
  actions: [
    [
      'Select the first four characters',
      (element) => {
        const input = element.shadowRoot!.querySelector('input')!;
        input.focus();
        input.setSelectionRange(0, 4);
        return `logical 0-4 is "${input.value.slice(0, 4)}", the first typed word, shown at the right. Arrow keys move visually or logically as your browser does.`;
      },
    ],
  ],
});
