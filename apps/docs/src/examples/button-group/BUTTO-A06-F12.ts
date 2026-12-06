import { exportButtonGroupTokens } from '@warlockcode/warui';
import {
  buttonGroupExample,
  choice,
  groupOf,
  groupSource,
} from '../../lib/button-group-example.js';

const labels = ['Copy', 'Export', 'Verify'] as const;

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A06-F12',
    title: 'Token export and strict style policies',
    description:
      'Exports all tokens as plain CSS or JSON with contrast data and supports CSP nonces without inline styles.',
    expectedBehavior:
      'Displays the full token export with contrast checks while rendering with a CSP nonce.',
    controls: [
      choice('theme', 'Theme', 'light', ['light', 'dark', 'high-contrast']),
      choice('format', 'Format', 'css', ['css', 'json']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const theme = String(values.theme ?? 'light') as
        | 'light'
        | 'dark'
        | 'high-contrast';
      const format = (values.format === 'json' ? 'json' : 'css') as
        | 'css'
        | 'json';
      const group = groupOf(doc, labels, [
        ['label', 'CSP-safe group'],
        ['theme', theme],
        ['nonce', 'demo-csp-nonce'],
      ]);
      const pre = doc.createElement('pre');
      pre.style.marginBlockStart = '0.75rem';
      pre.style.maxBlockSize = '14rem';
      pre.style.overflow = 'auto';
      pre.style.fontSize = '0.8rem';
      pre.textContent = exportButtonGroupTokens({
        theme,
        format,
        contrast: true,
      });
      target.append(group, pre);
    },
  },
  (frame) =>
    groupSource(frame, labels, [
      ['label', 'CSP-safe group'],
      ['nonce', 'demo-csp-nonce'],
    ]),
);
