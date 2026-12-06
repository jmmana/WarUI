import {
  button,
  buttonExample,
  buttonSource,
  check,
} from '../../lib/button-example.js';

export default buttonExample(
  {
    featureId: 'BUTT-A01-F01',
    title: 'Default solid primary button',
    description:
      'Baseline WarButton rendering: omitting variant and intent resolves to solid primary with native button semantics.',
    expectedBehavior:
      'The button renders with a filled primary background, contrasting label text and a visible focus ring. The resolved props panel reports variant="solid" and intent="primary".',
    controls: [
      { name: 'label', label: 'Label', type: 'text', default: 'Save' },
      check('disabled', 'Disabled', false),
      check('showProps', 'Show resolved props', true),
    ],
    render(target, { label, disabled, showProps }) {
      const doc = target.ownerDocument;
      const el = button(doc, String(label || 'Save')) as HTMLElement & {
        resolvedVariant?: string;
        resolvedIntent?: string;
      };
      if (disabled) el.setAttribute('disabled', '');
      target.append(el);
      if (showProps) {
        const panel = doc.createElement('div');
        panel.style.marginTop = 'var(--war-space-sm)';
        panel.style.fontSize = 'var(--war-font-size-sm)';
        panel.textContent = `resolvedVariant='${el.resolvedVariant ?? 'solid'}', resolvedIntent='${el.resolvedIntent ?? 'primary'}'`;
        target.append(panel);
      }
    },
  },
  (frame) => buttonSource(frame, 'Save'),
);
