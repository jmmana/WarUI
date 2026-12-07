import {
  button,
  buttonExample,
  buttonSource,
  choice,
} from '../../lib/button-example.js';

export default buttonExample(
  {
    featureId: 'BUTT-A01-F18',
    title: 'Token-level theming overrides',
    description:
      'Override --war-button-* CSS custom properties globally, per container, or per instance without selector hacks.',
    expectedBehavior:
      'Instance overrides take precedence over container overrides, and the exported CSS snippet reflects the selected scope.',
    controls: [
      {
        name: 'radius',
        label: 'Radius (px)',
        type: 'number',
        default: 16,
        min: 0,
        max: 32,
      },
      {
        name: 'dangerColor',
        label: 'Danger color',
        type: 'text',
        default: '#b91c1c',
      },
      choice('scope', 'Scope', 'container', [
        'global',
        'container',
        'instance',
      ]),
    ],
    render(target, { radius, dangerColor, scope }) {
      const doc = target.ownerDocument;
      const container = doc.createElement('div');
      container.style.display = 'flex';
      container.style.flexDirection = 'column';
      container.style.gap = 'var(--war-space-sm)';

      const row = doc.createElement('div');
      row.style.display = 'flex';
      row.style.gap = 'var(--war-space-sm)';

      const primary = button(doc, 'Primary', [['intent', 'primary']]);
      const danger = button(doc, 'Delete', [['intent', 'danger']]);

      const r = `${Number(radius)}px`;
      const d = String(dangerColor || '#b91c1c').trim();
      if (scope === 'instance') {
        danger.style.setProperty('--war-button-radius', r);
        danger.style.setProperty('--war-button-background', d);
      } else {
        row.style.setProperty('--war-button-radius', r);
        danger.style.setProperty('--war-button-background', d);
      }
      row.append(primary, danger);

      const snippet = doc.createElement('pre');
      snippet.style.margin = '0';
      snippet.style.fontSize = 'var(--war-font-size-xs)';
      const selector =
        scope === 'global'
          ? ':root'
          : scope === 'container'
            ? '.toolbar'
            : 'war-button.custom';
      snippet.textContent = `${selector} {\n  --war-button-radius: ${r};\n  --war-button-background: ${d};\n}`;

      container.append(row, snippet);
      target.append(container);
    },
  },
  (frame) =>
    buttonSource(frame, 'Delete', [
      ['intent', 'danger'],
      ['style', '--war-button-radius: 16px'],
    ]),
);
