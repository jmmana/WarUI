import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A03-F12',
  'Action events and cancellation',
  'Every action raises a cancellable event before it runs.',
  {
    attributes: [
      ['label', 'Message'],
      ['clearable', true],
      ['action-label', 'Send'],
    ],
    setup: ({ g, log, button }) => {
      g.onSubmit = () => log('sent');
      let block = false;
      button('Toggle veto', () => {
        block = !block;
        log(`veto ${block}`);
      });
      g.addEventListener('war-before-action', (event) => {
        if (block) event.preventDefault();
        log((event as CustomEvent).detail);
      });
    },
    code: "g.onSubmit = () => log('sent');\nlet block = false;\nbutton('Toggle veto', () => { block = !block; log(`veto ${block}`); });\ng.addEventListener('war-before-action', (event) => { if (block) event.preventDefault(); log((event as CustomEvent).detail); });",
  },
);
