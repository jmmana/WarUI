import { selectDemo, plain, multi } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A23-F12',
  'Async veto with pending state',
  'Removing a chip waits for a confirmation; Keep refuses it.',
  {
    options: plain,
    attributes: [multi],
    props: { value: ['Basil', 'Mint'], pendingTimeout: 8000 },
    events: ['war-change'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    setup: (el, target) =>
      el.addEventListener('war-before-remove', (e) => {
        const doc = target.ownerDocument;
        const { waitUntil } = (
          e as CustomEvent<{ waitUntil(p: Promise<boolean>): void }>
        ).detail;
        waitUntil(
          new Promise<boolean>((resolve) => {
            const row = doc.createElement('div');
            for (const [text, answer] of [
              ['Confirm', true],
              ['Keep', false],
            ] as const) {
              const button = doc.createElement('button');
              button.type = 'button';
              button.textContent = text;
              button.onclick = () => {
                row.remove();
                resolve(answer);
              };
              row.append(button);
            }
            target.append(row);
          }),
        );
      }),
  },
);
