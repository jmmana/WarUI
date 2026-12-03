import {
  actionButton,
  backToTopDemo,
  backToTopExample,
  backToTopSource,
  choice,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A02-F12',
    title: 'Infinite scroll awareness',
    description: 'Growing content never cancels or loops the scroll.',
    expectedBehavior:
      'While the scroll to the end runs, new paragraphs are added: fixed stops at the old end, follow lands on the new end.',
    controls: [
      choice('height', 'Dynamic height', 'follow', ['fixed', 'follow']),
    ],
    render(target, { height }) {
      const doc = target.ownerDocument;
      const { root, panel, button } = backToTopDemo(doc, [
        ['threshold', '40'],
        ['scroll-direction', 'down'],
        ['duration-ms', '1200'],
        ['dynamic-height', String(height)],
      ]);
      root.append(
        actionButton(doc, 'Scroll to end while content loads', () => {
          (button as HTMLElement & { scrollToBottom(): void }).scrollToBottom();
          let batches = 0;
          const timer = setInterval(() => {
            for (let i = 0; i < 5; i++) {
              const p = doc.createElement('p');
              p.textContent = 'Loaded paragraph';
              panel.append(p);
            }
            if (++batches >= 8) clearInterval(timer);
          }, 100);
        }),
      );
      target.append(root);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['container', '#panel'],
      ['scroll-direction', 'down'],
      ['dynamic-height', 'follow'],
    ]),
);
