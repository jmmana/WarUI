import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A02-F12',
    title: 'Success announcement text',
    description:
      'The live region says something distinct from the tooltip, so screen reader users hear a clear result.',
    expectedBehavior:
      'Click: the tooltip says Copied! while the live region (shown below) announces the longer text.',
    controls: [
      choice(
        'announce',
        'Announcement',
        'Launch code copied to the clipboard',
        ['Launch code copied to the clipboard', 'Copied', 'Código copiado'],
      ),
    ],
    render(target, state) {
      const el = copyButton(target, 'Copy code', [
        ['value', 'WARUI-2026-LAUNCH'],
        ['success-message', 'Copied!'],
        ['success-announcement', String(state.announce)],
      ]);
      const log = target.ownerDocument.createElement('p');
      log.textContent = 'Live region: (click to hear it)';
      el.addEventListener('war-copy-success', () => {
        queueMicrotask(() => {
          log.textContent = `Live region: ${el.shadowRoot?.querySelector('[role=status]')?.textContent?.trim() ?? ''}`;
        });
        setTimeout(() => {
          log.textContent = `Live region: ${el.shadowRoot?.querySelector('[role=status]')?.textContent?.trim() ?? ''}`;
        }, 50);
      });
      target.append(log);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy code', [
      ['value', 'WARUI-2026-LAUNCH'],
      ['success-message', 'Copied!'],
      ['success-announcement', 'Launch code copied to the clipboard'],
    ]),
);
