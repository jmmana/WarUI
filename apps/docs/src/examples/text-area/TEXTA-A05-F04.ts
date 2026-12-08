import {
  actions,
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A05-F04',
    title: 'Image paste and inline media',
    description:
      'Accepts pasted images as attachments or inline markdown markers with limits, host hooks, and editable alt text.',
    expectedBehavior:
      'Pasting an image attaches it with preview and editable alternative text, or inserts an inline marker in inline mode.',
    controls: [
      choice('paste', 'Paste mode', 'inline', ['attachment', 'inline']),
    ],
    render(target, { paste }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Bug report'],
        ['paste-images', String(paste)],
        ['max-images', '2'],
        ['placeholder', 'Paste a screenshot into this ticket…'],
      ]) as HTMLElement & {
        shadowRoot: ShadowRoot | null;
      };
      const status = readout(doc, 'Click Simulate image paste or paste an image.');
      const bar = actions(doc, [
        {
          label: 'Simulate image paste',
          onClick: () => {
            const ta = el.shadowRoot?.querySelector('textarea');
            if (!ta) return;
            const file = new File(['png'], 'screenshot.png', {
              type: 'image/png',
            });
            const evt = new Event('paste', {
              bubbles: true,
              cancelable: true,
            }) as ClipboardEvent;
            Object.defineProperty(evt, 'clipboardData', {
              value: {
                files: [file],
                items: [
                  {
                    kind: 'file',
                    type: 'image/png',
                    getAsFile: () => file,
                  },
                ],
                getData: () => '',
              },
            });
            ta.dispatchEvent(evt);
            status.textContent = 'Pasted screenshot.png — edit Alt text below.';
          },
        },
      ]);
      target.append(stack(doc, el, bar, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Bug report'],
      ['paste-images', 'inline'],
      ['max-images', '2'],
    ]),
);
