import {
  button,
  buttonExample,
  buttonSource,
  choice,
} from '../../lib/button-example.js';

export default buttonExample(
  {
    featureId: 'theming',
    title: 'Button theming and density',
    description: 'Set a theme and density on any container to scope tokens.',
    expectedBehavior:
      'The button uses the scoped colors and spacing independently of the portal settings.',
    controls: [
      choice('theme', 'Example theme', 'dark', [
        'light',
        'dark',
        'high-contrast',
      ]),
      choice('density', 'Example density', 'normal', [
        'compact',
        'normal',
        'comfortable',
      ]),
    ],
    render(target, { theme, density }) {
      const doc = target.ownerDocument;
      const scope = doc.createElement('div');
      scope.dataset.warTheme = String(theme);
      scope.dataset.warDensity = String(density);
      scope.style.padding = 'var(--war-space-md)';
      scope.style.background = 'var(--war-color-background)';
      scope.append(button(doc, 'Save changes'));
      target.append(scope);
    },
  },
  (frame) =>
    `<div data-war-theme="dark" data-war-density="compact">\n  ${buttonSource(frame, 'Save changes')}\n</div>`,
);
