import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A06-F05',
  'Three-pane mail layout',
  'Folders, list and message with limits on each.',
  {
    attributes: [['collapse-buttons', true]],
    setup: ({ s, log, button, el }) => {
      const sizes = () =>
        log(
          `${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`,
        );
      s.replaceChildren(
        el('div', 'Inbox\nSent', {
          'data-title': 'Folders',
          'data-size': '140px',
          'data-min': '100px',
          'data-max': '220px',
          'data-collapsible': '',
          style: 'white-space:pre',
        }),
        el('div', 'Invoice\nMeeting', {
          'data-title': 'List',
          'data-size': '35%',
          style: 'white-space:pre',
        }),
        el('div', 'Message body', {
          'data-title': 'Message',
          'data-min': '160px',
        }),
      );
      button('Hide folders', async () => {
        s.toggle(0);
        await s.updateComplete;
        sizes();
      });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\ns.replaceChildren(el('div', 'Inbox\\nSent', { 'data-title': 'Folders', 'data-size': '140px', 'data-min': '100px', 'data-max': '220px', 'data-collapsible': '', style: 'white-space:pre' }), el('div', 'Invoice\\nMeeting', { 'data-title': 'List', 'data-size': '35%', style: 'white-space:pre' }), el('div', 'Message body', { 'data-title': 'Message', 'data-min': '160px' }));\nbutton('Hide folders', async () => { s.toggle(0); await s.updateComplete; sizes(); });",
  },
);
