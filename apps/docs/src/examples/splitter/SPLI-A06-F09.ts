import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A06-F09',
  'Chat with context panel',
  'Messages stay beside a context panel that can be hidden.',
  {
    attributes: [['collapse-buttons', true]],
    setup: ({ s, log, button, el }) => {
      const chat = el('div', '', { 'data-title': 'Chat' });
      const input = el('input', '', {
        'aria-label': 'Message',
      }) as HTMLInputElement;
      chat.append(el('p', 'Hello!'), input);
      s.replaceChildren(
        chat,
        el('div', 'Order 1042, shipped', {
          'data-title': 'Context',
          'data-size': '35%',
          'data-collapsible': '',
        }),
      );
      button('Send', () => {
        input.before(el('p', input.value || 'Where is my order?'));
        log('sent');
      });
      button('Toggle context', () => {
        s.toggle(1);
      });
    },
    code: "const chat = el('div', '', { 'data-title': 'Chat' });\nconst input = el('input', '', { 'aria-label': 'Message' }) as HTMLInputElement;\nchat.append(el('p', 'Hello!'), input);\ns.replaceChildren(chat, el('div', 'Order 1042, shipped', { 'data-title': 'Context', 'data-size': '35%', 'data-collapsible': '' }));\nbutton('Send', () => { input.before(el('p', input.value || 'Where is my order?')); log('sent'); });\nbutton('Toggle context', () => { s.toggle(1); });",
  },
);
