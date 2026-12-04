import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A06-F12',
  'Token export and strict style policies',
  'Export every token as plain text. Brand styles use adopted style sheets, so no inline style or unsafe CSP is needed.',
  {
    name: 'brand',
    label: 'Brand colour (hex)',
    type: 'text',
    default: '#0f766e',
  },
  {},
  (panel, value, target) => {
    panel.brand = String(value);
    const output = target.ownerDocument.createElement('pre');
    const button = target.ownerDocument.createElement('button');
    button.type = 'button';
    button.textContent = 'Export tokens';
    button.onclick = () => {
      output.textContent = panel.exportTokens();
    };
    target.append(button, output);
  },
);
