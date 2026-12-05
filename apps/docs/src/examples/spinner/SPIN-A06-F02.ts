import {
  attrs,
  card,
  choice,
  paragraph,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A06-F02',
    title: 'Light and dark theme sync',
    description:
      'Synchronizes automatically with `data-theme`, `.dark` class ancestors, and `prefers-color-scheme` when `theme="auto"`, or accepts explicit `theme="light"` and `theme="dark"` overrides.',
    expectedBehavior:
      'Switching themes updates track ring contrast, label contrast, and overlay card surface immediately.',
    controls: [
      choice('theme', 'Theme', 'auto', ['auto', 'light', 'dark']),
      choice('type', 'Variant', 'ring', ['ring', 'dots', 'bars', 'orbit', 'pulse']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const resolvedTheme = String(values.theme);
      const inlineEl = spinner(doc, [
        ['label', 'Syncing workspace'],
        ['label-placement', 'bottom'],
        ...attrs(values, { theme: 'theme', type: 'type' }),
      ]);

      const overlayHost = doc.createElement('div');
      overlayHost.style.position = 'relative';
      overlayHost.style.padding = 'var(--war-space-lg)';
      overlayHost.style.borderRadius = 'var(--war-radius-md)';
      overlayHost.style.border = 'var(--war-border-width) solid var(--war-color-border-subtle)';
      overlayHost.style.minInlineSize = '15rem';
      overlayHost.style.minBlockSize = '7rem';
      if (resolvedTheme === 'dark' || resolvedTheme === 'light') {
        overlayHost.setAttribute('data-war-theme', resolvedTheme);
      }
      overlayHost.style.background = 'var(--war-color-surface)';
      overlayHost.style.color = 'var(--war-color-on-surface)';
      overlayHost.append(
        paragraph(doc, 'Workspace data surface'),
        spinner(doc, [
          ['overlay', true],
          ['loading', true],
          ['show-card', true],
          ['label', 'Refreshing theme'],
          ['label-placement', 'end'],
          ...attrs(values, { theme: 'theme', type: 'type' }),
        ]),
      );

      const preview = card(doc, inlineEl, overlayHost);
      if (resolvedTheme === 'dark' || resolvedTheme === 'light') {
        preview.setAttribute('data-war-theme', resolvedTheme);
        preview.style.background = 'var(--war-color-surface)';
        preview.style.color = 'var(--war-color-on-surface)';
      }
      target.append(preview);
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['theme', 'dark'],
      ['type', 'ring'],
      ['label', 'Syncing workspace'],
      ['label-placement', 'bottom'],
    ]),
);
