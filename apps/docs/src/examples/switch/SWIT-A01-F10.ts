import {
  actionButton,
  switchExample,
  switchSource,
} from '../../lib/switch-example.js';

export default switchExample(
  {
    featureId: 'SWIT-A01-F10',
    title: 'Dirty, touched and pristine flags',
    description: 'Tracks whether the state changed or the switch was visited.',
    expectedBehavior:
      'The flags update after a change or blur and clear on reset.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = doc.createElement('war-switch') as HTMLElement &
        Record<string, unknown>;
      el.textContent = 'Newsletter';
      const flags = doc.createElement('output');
      const show = () =>
        (flags.textContent = `dirty: ${String(el.dirty)}, touched: ${String(el.touched)}`);
      el.addEventListener('war-change', () => queueMicrotask(show));
      el.addEventListener('blur', show, true);
      target.append(el, doc.createElement('br'), flags);
      actionButton(target, 'Reset', () => {
        (el.reset as () => void)();
        show();
      });
      queueMicrotask(show);
    },
  },
  (frame) => switchSource(frame, 'Newsletter', []),
);
