import {
  button,
  buttonExample,
  buttonSource,
  choice,
} from '../../lib/button-example.js';

export default buttonExample(
  {
    featureId: 'BUTT-A01-F11',
    title: 'Contrast-safe custom colors',
    description:
      'Automatically chooses light or dark labels and enforces or warns when manual label colors fall below 4.5:1.',
    expectedBehavior:
      'Auto picks the highest-contrast label; enforce replaces an insufficient labelColor; off keeps it while logging in dev mode.',
    controls: [
      {
        name: 'customColor',
        label: 'Base color',
        type: 'text',
        default: '#a7f3d0',
      },
      choice('contrastMode', 'Contrast mode', 'auto', [
        'auto',
        'enforce',
        'off',
      ]),
      {
        name: 'labelColor',
        label: 'Manual labelColor',
        type: 'text',
        default: '',
      },
    ],
    render(target, { customColor, contrastMode, labelColor }) {
      const doc = target.ownerDocument;
      const attrs: [string, string][] = [
        ['intent', 'custom'],
        ['custom-color', String(customColor || '#a7f3d0')],
        ['contrast-mode', String(contrastMode)],
      ];
      if (String(labelColor).trim()) {
        attrs.push(['label-color', String(labelColor).trim()]);
      }
      const el = button(doc, 'Mint action', attrs);
      const status = doc.createElement('div');
      status.style.marginTop = 'var(--war-space-sm)';
      status.style.fontSize = 'var(--war-font-size-sm)';
      status.textContent = 'No contrast warnings.';
      el.addEventListener('war-button-contrast-warning', (event: Event) => {
        const detail = (
          event as CustomEvent<{ ratio: number; required: number }>
        ).detail;
        status.textContent = `Contrast warning: ${detail.ratio}:1 (needs ${detail.required}:1)`;
      });
      target.append(el, status);
    },
  },
  (frame) =>
    buttonSource(frame, 'Mint action', [
      ['intent', 'custom'],
      ['custom-color', '#a7f3d0'],
      ['contrast-mode', 'enforce'],
    ]),
);
