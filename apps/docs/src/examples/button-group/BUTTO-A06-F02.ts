import {
  buttonGroupExample,
  choice,
  groupOf,
  groupSource,
  when,
} from '../../lib/button-group-example.js';

const labels = ['Overview', 'Metrics', 'Settings'] as const;

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A06-F02',
    title: 'Light, dark and auto themes',
    description:
      'Built-in light and dark themes follow a page setting or the system preference and switch without flicker.',
    expectedBehavior:
      'Changing the theme switches surface, text and accent colours immediately.',
    controls: [choice('theme', 'Theme', 'auto', ['auto', 'light', 'dark'])],
    render(target, values) {
      const doc = target.ownerDocument;
      const theme = String(values.theme ?? 'auto');
      const box = doc.createElement('div');
      box.style.padding = '1rem';
      box.style.borderRadius = '0.5rem';
      box.style.background = 'var(--war-color-surface)';
      box.style.color = 'var(--war-color-on-surface)';
      if (theme !== 'auto') box.setAttribute('data-war-theme', theme);
      const group = groupOf(doc, labels, [
        ['label', 'Workspace'],
        ['mode', 'single'],
        ['value', 'Overview'],
        ...when('theme', theme),
      ]);
      const out = doc.createElement('output');
      out.style.display = 'block';
      out.style.marginBlockStart = '0.5rem';
      out.textContent = `Resolved theme: ${(group as unknown as { resolvedTheme?: string }).resolvedTheme ?? theme}`;
      box.append(group, out);
      target.append(box);
    },
  },
  (frame) =>
    groupSource(frame, labels, [
      ['label', 'Workspace'],
      ['mode', 'single'],
      ['value', 'Overview'],
      ['theme', 'dark'],
    ]),
);
