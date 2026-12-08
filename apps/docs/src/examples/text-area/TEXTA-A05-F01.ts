import {
  actions,
  check,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A05-F01',
    title: 'Auto-save drafts',
    description:
      'Saves a draft locally or to host storage at intervals and restores it after reload with a saved indicator and discard action.',
    expectedBehavior:
      'Typing saves a draft under draftKey; clicking Simulate reload restores the saved text and announces restoration once.',
    controls: [check('persist', 'Enable autosave', true)],
    render(target, { persist }) {
      const doc = target.ownerDocument;
      const key = 'docs-reply-draft';
      const status = readout(doc, 'Type to save a draft locally.');
      const mountHost = doc.createElement('div');

      const buildField = () => {
        mountHost.innerHTML = '';
        const el = textArea(doc, '', [
          ['label', 'Support reply'],
          ['draft-key', key],
          ...(persist ? [['autosave', '350'] as [string, string]] : []),
          ['placeholder', 'Write a long reply…'],
        ]) as HTMLElement & {
          saveDraft?: () => Promise<boolean>;
          clearDraft?: () => Promise<void>;
        };
        el.addEventListener('war-text-area-draft-save', () => {
          status.textContent = 'Draft saved locally.';
        });
        el.addEventListener('war-text-area-draft-restore', () => {
          status.textContent = 'Draft restored after reload.';
        });
        el.addEventListener('war-text-area-draft-clear', () => {
          status.textContent = 'Draft cleared.';
        });
        mountHost.append(el);
        return el;
      };

      let current = buildField();
      const bar = actions(doc, [
        {
          label: 'Simulate reload',
          onClick: () => {
            current = buildField();
          },
        },
        {
          label: 'Clear draft',
          onClick: () => {
            void current.clearDraft?.();
          },
        },
      ]);

      target.append(stack(doc, mountHost, bar, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Support reply'],
      ['draft-key', 'ticket-42-reply'],
      ['autosave', '500'],
    ]),
);
