import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A18-F19',
  'Enter and Escape safety during IME composition',
  'Enter and Escape that belong to an input method neither choose nor close.',
  {
    attributes: [
      ['label', 'City'],
      ['searchable', true],
    ],
    options: ['とうきょう', 'おおさか', 'きょうと'],
    events: ['war-change', 'war-close'],
    setup: (el, target) => {
      const button = (key: string) => {
        const node = el.ownerDocument.createElement('button');
        node.type = 'button';
        node.textContent = `${key} while composing`;
        node.onmousedown = (event) => event.preventDefault();
        node.onclick = () => {
          el.show();
          setTimeout(() =>
            el.shadowRoot?.querySelector('[part=search]')?.dispatchEvent(
              new KeyboardEvent('keydown', {
                key,
                isComposing: true,
                bubbles: true,
              }),
            ),
          );
        };
        return node;
      };
      target.append(button('Enter'), button('Escape'));
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
