import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A18-F18',
  'IME composition-aware filtering',
  'Filtering waits for the input method to commit, unless told otherwise. Works with a real IME or the buttons.',
  {
    attributes: [
      ['label', 'City'],
      ['searchable', true],
    ],
    options: ['とうきょう', 'おおさか', 'きょうと', 'なごや'],
    events: ['war-search'],
    actions: {
      'filter while composing': (el) => (el.filterDuringComposition = true),
      wait: (el) => (el.filterDuringComposition = false),
    },
    setup: (el, target) => {
      const say = el.ownerDocument.createElement('output');
      const compose = (type: string, data: string) => {
        const input =
          el.shadowRoot?.querySelector<HTMLInputElement>('[part=search]');
        if (!input) return;
        if (type === 'input') input.value = data;
        input.dispatchEvent(
          type === 'input'
            ? new Event('input')
            : new CompositionEvent(type, { data }),
        );
        say.textContent = `${type} ${data}`;
      };
      const button = (text: string, run: () => void) => {
        const node = el.ownerDocument.createElement('button');
        node.type = 'button';
        node.textContent = text;
        node.onmousedown = (event) => event.preventDefault();
        node.onclick = run;
        return node;
      };
      target.append(
        button('start composing', () => {
          el.show();
          setTimeout(() => {
            compose('compositionstart', '');
            compose('input', 'き');
          }, 100);
        }),
        button('commit', () => compose('compositionend', 'き')),
        say,
      );
    },
  },
);
