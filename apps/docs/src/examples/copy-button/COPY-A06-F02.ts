import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A06-F02',
    title: 'Light, dark and auto themes',
    description:
      'Ships light and dark themes that follow the system preference or a page setting and switch in pure CSS without flicker.',
    expectedBehavior:
      'Switch theme between auto, light and dark: colours update immediately.',
    controls: [
      choice('theme', 'Theme', 'light', ['auto', 'light', 'dark']),
      choice('variant', 'Variant', 'filled', ['filled', 'outlined', 'ghost']),
    ],
    api: [
      {
        kind: 'attribute',
        name: 'theme',
        type: 'auto | light | dark | high-contrast',
        description:
          'Sets data-war-theme on the host for light/dark/high-contrast; auto follows the nearest region and prefers-color-scheme.',
      },
    ],
    render(target, state) {
      const box = target.ownerDocument.createElement('div');
      box.setAttribute('data-war-theme', String(state.theme));
      box.style.padding = '1rem';
      box.style.borderRadius = '0.5rem';
      if (state.theme === 'dark') {
        box.style.background = '#111827';
        box.style.color = '#f8fafc';
      }
      target.append(box);
      copyButton(box, 'Copy snippet', [
        ['value', 'npm install @warlockcode/warui'],
        ['theme', String(state.theme)],
        ['variant', String(state.variant)],
      ]);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy snippet', [
      ['value', 'npm install @warlockcode/warui'],
      ['theme', 'dark'],
    ]),
);
