import {
  button,
  buttonExample,
  buttonSource,
  check,
  choice,
} from '../../lib/button-example.js';

const variants = [
  'solid',
  'tonal',
  'outlined',
  'ghost',
  'link',
  'elevated',
  'gradient',
];

export default buttonExample(
  {
    featureId: 'BUTT-A01-F17',
    title: 'Forced-colors / high-contrast mode',
    description:
      'System-color rendering under Windows forced-colors mode so every variant preserves borders, focus rings, and states.',
    expectedBehavior:
      'Emulation removes shadows/gradients, renders ButtonText borders on every variant, LinkText on links, and Highlight on focus/pressed.',
    controls: [
      check('emulation', 'Forced-colors emulation', true),
      choice('systemTheme', 'System theme', 'dark', [
        'dark',
        'light',
        'default',
      ]),
    ],
    render(target, { emulation, systemTheme }) {
      const doc = target.ownerDocument;
      const frame = doc.createElement('div');
      frame.style.display = 'flex';
      frame.style.flexWrap = 'wrap';
      frame.style.gap = 'var(--war-space-sm)';
      frame.style.padding = 'var(--war-space-md)';
      frame.style.borderRadius = 'var(--war-radius-md)';
      if (systemTheme === 'dark' || systemTheme === 'light') {
        frame.dataset.warTheme = String(systemTheme);
      }
      frame.style.background = 'var(--war-color-surface)';

      for (const variant of variants) {
        const attrs: [string, string | true][] = [['variant', variant]];
        if (emulation) attrs.push(['forced-colors', true]);
        frame.append(button(doc, variant, attrs));
      }
      const disabledAttrs: [string, string | true][] = [
        ['variant', 'outlined'],
        ['disabled', true],
      ];
      if (emulation) disabledAttrs.push(['forced-colors', true]);
      frame.append(button(doc, 'disabled', disabledAttrs));

      target.append(frame);
    },
  },
  (frame) =>
    buttonSource(frame, 'Action', [
      ['variant', 'ghost'],
      ['forced-colors', true],
    ]),
);
