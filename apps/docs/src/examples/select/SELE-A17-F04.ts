import { selectExample } from '../../lib/select-example.js';

export default selectExample({
  id: 'SELE-A17-F04',
  title: 'Light and dark themes',
  description:
    'Colors come from theme tokens, so the select follows the theme.',
  setup(element, target) {
    const button = target.ownerDocument.createElement('button');
    button.type = 'button';
    button.textContent = 'Toggle theme';
    button.addEventListener('click', () => {
      const root = target.ownerDocument.documentElement;
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    });
    target.append(button);
  },
});
