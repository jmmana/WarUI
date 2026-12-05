import {
  chip,
  chipExample,
  chipSource,
  choice,
  row,
} from '../../lib/chip-example.js';
import { exportChipTokens } from '@warlockcode/warui';

export default chipExample(
  {
    featureId: 'CHIP-A06-F12',
    title: 'Token export and strict style policies',
    description:
      'exportChipTokens() exports every WarChip CSS token with WCAG contrast guidance in CSS or JSON format, and installChipThemeSheet() supports CSP nonces without inline styles.',
    expectedBehavior:
      'Switch between CSS and JSON export formats to inspect the complete token contract.',
    controls: [choice('format', 'Export format', 'css', ['css', 'json'])],
    render(target, { format }) {
      const doc = target.ownerDocument;
      const el = chip(doc, '', [
        ['label', 'CSP-safe chip'],
        ['tone', 'info'],
        ['appearance', 'soft'],
      ]);
      const pre = doc.createElement('pre');
      pre.style.marginBlockStart = 'var(--war-space-sm)';
      pre.style.padding = 'var(--war-space-sm)';
      pre.style.fontSize = 'var(--war-font-size-xs)';
      pre.style.overflow = 'auto';
      pre.style.maxBlockSize = '12rem';
      pre.textContent = exportChipTokens({
        format: format === 'json' ? 'json' : 'css',
      });
      target.append(row(doc, el), pre);
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'CSP-safe chip'],
      ['tone', 'info'],
      ['appearance', 'soft'],
    ]),
);
