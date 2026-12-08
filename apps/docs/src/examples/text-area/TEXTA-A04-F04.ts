import {
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A04-F04',
    title: 'Header and footer toolbars',
    description:
      'Renders responsive data-driven formatting and action toolbars above, below, or on both edges of the editor.',
    expectedBehavior:
      'Toolbar buttons wrap cleanly on narrow screens, format selected text, and emit war-text-area-toolbar-action.',
    controls: [
      choice('toolbarPosition', 'Toolbar position', 'header', [
        'header',
        'footer',
        'both',
      ]),
    ],
    render(target, { toolbarPosition }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Comment'],
        ['toolbar-position', String(toolbarPosition)],
        ['show-count', true],
        ['value', 'Select text and use a toolbar action.'],
      ]) as HTMLElement & {
        toolbar: unknown;
      };
      el.toolbar = {
        position: String(toolbarPosition),
        items: [
          { id: 'bold', label: 'Bold', text: 'B', action: 'bold', shortcut: 'Ctrl+B' },
          { id: 'italic', label: 'Italic', text: 'I', action: 'italic', shortcut: 'Ctrl+I' },
          { id: 'code', label: 'Code', text: '</>', action: 'code' },
          { id: 'div', label: '', kind: 'divider' },
          { id: 'clear', label: 'Clear', action: 'clear' },
        ],
        footerItems: [
          { id: 'copy', label: 'Copy', action: 'copy' },
          { id: 'expand', label: 'Fullscreen', action: 'fullscreen' },
        ],
      };
      const status = readout(doc, 'Click a toolbar button.');
      el.addEventListener('war-text-area-toolbar-action', (e) => {
        const d = (e as CustomEvent<{ id: string; position: string }>).detail;
        status.textContent = `Activated "${d.id}" in ${d.position} toolbar.`;
      });
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Comment'],
      ['toolbar-position', 'header'],
      ['show-count', true],
    ]),
);
