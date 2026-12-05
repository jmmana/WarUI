import {
  copyButton,
  copyButtonExample,
  copyButtonSource,
  toggle,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A04-F07',
    title: 'Copy event with details',
    description:
      'Emits structured copy lifecycle events carrying value, format, method, and result in documented order.',
    expectedBehavior:
      'Click Copy and observe the ordered event log (war-copy-before -> war-copy -> war-copy-success -> war-copy-state-change). Enable Cancel to block the copy.',
    controls: [toggle('cancel', 'Cancel via war-copy', false)],
    render(target, state) {
      const el = copyButton(target, 'Copy snippet', [
        ['value', 'npm install @warlockcode/warui'],
        ['format', 'text'],
        ['language', 'bash'],
      ]);
      const log = target.ownerDocument.createElement('pre');
      log.textContent = 'Event log appears here.';
      const entries: string[] = [];
      const push = (line: string) => {
        entries.push(line);
        log.textContent = entries.slice(-6).join('\n');
      };
      el.addEventListener('war-copy-before', () => push('1. war-copy-before'));
      el.addEventListener('war-copy', (event) => {
        if (state.cancel) {
          event.preventDefault();
          push('2. war-copy (preventDefault called)');
        } else {
          push('2. war-copy');
        }
      });
      el.addEventListener('war-copy-success', (event) => {
        const d = (
          event as CustomEvent<{
            value: string;
            format: string;
            result: string;
            method: string;
          }>
        ).detail;
        push(
          `3. war-copy-success (${d.format}, ${d.method}, result=${d.result}, value="${d.value}")`,
        );
      });
      el.addEventListener('war-copy-error', (event) => {
        const d = (
          event as CustomEvent<{ reason: string; result?: string }>
        ).detail;
        push(`3. war-copy-error (reason=${d.reason}, result=${d.result ?? ''})`);
      });
      target.append(log);
    },
  },
  (frame) =>
    copyButtonSource(
      frame,
      'Copy snippet',
      [
        ['value', 'npm install @warlockcode/warui'],
        ['format', 'text'],
        ['language', 'bash'],
      ],
      "// Listen for 'war-copy', 'war-copy-success', and 'war-copy-error'",
    ),
);
