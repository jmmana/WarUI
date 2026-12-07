import {
  actions,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A05-F03',
    title: 'Attachments with the text',
    description:
      'Attaches files or images below the field with thumbnail previews, count/size limits, and accessible list removal.',
    expectedBehavior:
      'Adding attachments renders them in a list below the field; exceeding maxFiles emits war-text-area-attachment-error.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', 'Status update'],
        ['attachable', true],
        ['max-files', '3'],
        ['placeholder', 'Attach files or drop them here…'],
      ]) as HTMLElement & {
        addAttachments?: (
          items: {
            id?: string;
            name: string;
            size: number;
            type?: string;
            previewUrl?: string;
          }[],
        ) => void;
      };
      const status = readout(doc, 'Up to 3 attachments allowed.');
      el.addAttachments?.([
        {
          id: 'demo-doc',
          name: 'release-notes.md',
          size: 2048,
          type: 'text/markdown',
        },
      ]);
      el.addEventListener('war-text-area-attachment-error', (e) => {
        const d = (e as CustomEvent<{ message: string }>).detail;
        status.textContent = d.message;
      });
      const bar = actions(doc, [
        {
          label: 'Attach sample file',
          onClick: () => {
            el.addAttachments?.([
              {
                name: `report-${Date.now() % 100}.txt`,
                size: 512,
                type: 'text/plain',
              },
            ]);
          },
        },
      ]);
      target.append(stack(doc, el, bar, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Status update'],
      ['attachable', true],
      ['max-files', '3'],
    ]),
);
