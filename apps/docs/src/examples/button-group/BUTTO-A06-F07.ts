import { createButtonGroupTheme } from '@warlockcode/warui';
import {
  buttonGroupExample,
  choice,
  groupOf,
  groupSource,
} from '../../lib/button-group-example.js';

const labels = ['Deploy', 'Preview', 'Logs'] as const;

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A06-F07',
    title: 'Brand theming kit',
    description:
      'Generates a complete token theme from brand colour, radius and scheme while checking WCAG contrast for every state.',
    expectedBehavior:
      'A complete token set and contrast report appear and restyle the group live.',
    controls: [
      { name: 'color', label: 'Brand colour', type: 'text', default: '#0f766e' },
      choice('radius', 'Radius', '0.5rem', ['0', '0.25rem', '0.5rem', '1rem']),
      choice('scheme', 'Scheme', 'light', ['light', 'dark']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const color = String(values.color ?? '#0f766e').trim();
      const radius = String(values.radius ?? '0.5rem');
      const scheme = (values.scheme === 'dark' ? 'dark' : 'light') as 'light' | 'dark';

      const group = groupOf(doc, labels, [
        ['label', 'Brand toolbar'],
        ['mode', 'single'],
        ['value', 'Deploy'],
        ['theme', scheme],
      ]);
      const pre = doc.createElement('pre');
      pre.style.marginBlockStart = '0.5rem';
      pre.style.fontSize = '0.8rem';
      try {
        const theme = createButtonGroupTheme({ color, radius, scheme });
        (group as unknown as { brand?: unknown }).brand = { color, radius, scheme };
        const checks = theme.contrast
          .map((c) => `${c.name}: ${c.ratio}:1 (${c.pass ? 'PASS' : 'FAIL'})`)
          .join('\n');
        pre.textContent = `${checks}\n\n${theme.css(':root')}`;
      } catch (error) {
        pre.textContent = error instanceof Error ? error.message : String(error);
      }
      target.append(group, pre);
    },
  },
  (frame) =>
    groupSource(frame, labels, [
      ['label', 'Brand toolbar'],
      ['mode', 'single'],
      ['value', 'Deploy'],
    ]),
);
