import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A23-F10',
  'Cancellable open and close',
  'Block opening or closing.',
  {
    options: plain,
    actions: {
      'block open': (el) => (el.dataset.noOpen = el.dataset.noOpen ? '' : '1'),
      'block close': (el) =>
        (el.dataset.noClose = el.dataset.noClose ? '' : '1'),
    },
    events: ['war-open', 'war-close'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    setup: (el) => {
      el.addEventListener(
        'war-before-open',
        (e) => el.dataset.noOpen && e.preventDefault(),
      );
      el.addEventListener(
        'war-before-close',
        (e) => el.dataset.noClose && e.preventDefault(),
      );
    },
  },
);
