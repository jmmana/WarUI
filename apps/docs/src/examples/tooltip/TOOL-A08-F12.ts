import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { choice, demo } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A08-F12',
    title: 'Token export and strict style policies',
    description:
      'exportTokens() lists every token as plain CSS with contrast data. Instance tokens use adopted style sheets, and a nonce is applied where a style element is needed, so no inline styles are required.',
    expectedBehavior:
      'Press Export. The list of tokens with contrast ratios appears; nothing is written to a style attribute.',
    controls: [
      choice('theme', 'Theme', 'light', ['light', 'dark', 'high-contrast']),
    ],
    render(target, { theme }) {
      const { button, tip, output } = demo(target);
      const tooltip = tip(button('Preview'), {
        content: 'Strict policy safe.',
        theme: theme === 'dark' || theme === 'high-contrast' ? theme : 'light',
        tokens: { '--war-tooltip-radius': '6px' },
      });
      const result = output('');
      result.style.whiteSpace = 'pre';
      result.style.maxHeight = '14rem';
      result.style.overflow = 'auto';
      const exporter = button('Export tokens', async () => {
        result.textContent = await tooltip.exportTokens('.war-theme');
      });
      target.insertBefore(exporter, result);
    },
  },
  '<button type="button">Preview</button>',
  [
    ['theme', 'dark'],
    ['content', 'Strict policy safe.'],
  ],
);
