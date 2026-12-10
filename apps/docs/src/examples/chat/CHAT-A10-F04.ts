import { chatExample, status } from '../../lib/chat-example.js';

export default {
  ...chatExample(
    {
      featureId: 'CHAT-A10-F04',
      title: 'Quick replies as a choice',
      description:
        'war-chat-quick-replies is a role="group" named by the question. One tab stop, arrow/Home/End move between options, focus goes to the first option when focus-on-show is set after a user-initiated send, and it works while the composer is disabled. The chosen option stays visible.',
      expectedBehavior:
        'Choosing an option keeps all options visible and marks the chosen one.',
      controls: [],
      render(target) {
        const doc = target.ownerDocument;
        const composer = doc.createElement('war-chat-composer');
        (composer as HTMLElement & { disabled: boolean }).disabled = true;
        const el = doc.createElement('war-chat-quick-replies');
        Object.assign(el, {
          question: 'Which period?',
          options: ['Today', 'This week', 'This month'],
          focusOnShow: true,
        });
        const out = status(target, 'Pick a period.');
        el.addEventListener('war-chat-quick-reply', (e) => {
          out.textContent = `Chosen: ${(e as CustomEvent<{ label: string }>).detail.label}`;
        });
        target.append(el, composer);
      },
    },
    () =>
      `<war-chat-quick-replies question="Which period?" focus-on-show></war-chat-quick-replies>\n<script>el.options = ['Today', 'This week', 'This month'];</script>`,
  ),
  element: 'war-chat-quick-replies',
};
