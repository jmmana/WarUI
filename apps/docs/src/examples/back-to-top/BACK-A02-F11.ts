import {
  actionButton,
  backToTopDemo,
  backToTopExample,
  backToTopSource,
  choice,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A02-F11',
    title: 'Programmatic API',
    description: 'Scroll, show and hide from code and wait for the result.',
    expectedBehavior:
      'Each method acts on the button; scroll methods resolve with the outcome shown in the status line.',
    controls: [
      choice('method', 'Method', 'scrollToTop', [
        'scrollToTop',
        'scrollToBottom',
        'show',
        'hide',
      ]),
    ],
    render(target, { method }) {
      const { root, button, result } = backToTopDemo(target.ownerDocument, [
        ['threshold', '40'],
        ['duration-ms', '600'],
      ]);
      const api = button as HTMLElement & {
        scrollToTop(): Promise<{ status: string }>;
        scrollToBottom(): Promise<{ status: string }>;
        show(): void;
        hide(): void;
      };
      root.append(
        actionButton(target.ownerDocument, `Call ${String(method)}()`, () => {
          if (method === 'show') api.show();
          else if (method === 'hide') api.hide();
          else
            void api[
              method === 'scrollToBottom' ? 'scrollToBottom' : 'scrollToTop'
            ]().then(({ status }) => {
              result.textContent = `Promise resolved: ${status}`;
            });
        }),
      );
      target.append(root);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['container', '#panel'],
      ['duration-ms', '600'],
    ]),
);
