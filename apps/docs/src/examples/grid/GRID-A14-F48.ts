import type { Example } from '../../lib/examples.js';
import { mountEditDemo } from './_demo/edit-demo.js';

const source =
  "const e = mountEditDemo(target);\nconst state = e.demo.output('Composition', 'idle', 'IME');\ne.demo.view.element.addEventListener('compositionstart', () => (state.textContent = 'composing: Enter is left to the IME'));\ne.demo.view.element.addEventListener('compositionend', () => (state.textContent = 'composed: Enter commits'));\ne.demo.button('Edit first name', () => e.start('1', 'name'));";

export default {
  featureId: 'GRID-A14-F48',
  title: 'IME composition-safe editing',
  description:
    'When a user starts typing with an Input Method Editor (Chinese, Japanese, Korean), the editor opens from the very first keystroke without losing or duplicating composed characters, and Enter during composition confirms the candidate instead of committing the cell. This merges the IME ideas listed in this part, a later editing part and the internationalization area.',
  expectedBehavior:
    'With an IME active, typing in a focused cell opens the editor and the composed text appears correctly; Enter selects the candidate and a second Enter commits.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'imeEnabled',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'compositionstart',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'compositionend',
      description: 'Specified surface; shown here with the headless kit.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const e = mountEditDemo(target);
    const state = e.demo.output('Composition', 'idle', 'IME');
    e.demo.view.element.addEventListener(
      'compositionstart',
      () => (state.textContent = 'composing: Enter is left to the IME'),
    );
    e.demo.view.element.addEventListener(
      'compositionend',
      () => (state.textContent = 'composed: Enter commits'),
    );
    e.demo.button('Edit first name', () => e.start('1', 'name'));
  },
} satisfies Example;
