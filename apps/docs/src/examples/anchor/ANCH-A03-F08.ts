import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A03-F08',
  'Scroll into view of a target after load',
  'wait-for-target waits for a section that arrives late.',
  {
    setup: ({ d, log, button, el }) => {
      d.waitForTarget = 5000;
      d.items = [...(d.items ?? []), { id: 'late', label: 'Late section' }];
      button('Link to #late, then load it', () => {
        window.history.replaceState(null, '', '#late');
        window.dispatchEvent(new PopStateEvent('popstate'));
        d.restoreScroll = true;
        window.dispatchEvent(new PopStateEvent('popstate'));
        setTimeout(() => {
          (d.container as HTMLElement).append(
            el('h2', 'Late section', { id: 'late' }),
            el('div', '', { style: 'block-size:16rem' }),
          );
          log('section arrived');
        }, 800);
      });
    },
    code: "d.waitForTarget = 5000;\nd.items = [...(d.items ?? []), { id: 'late', label: 'Late section' }];\nbutton('Link to #late, then load it', () => {\n  window.history.replaceState(null, '', '#late');\n  window.dispatchEvent(new PopStateEvent('popstate'));\n  d.restoreScroll = true;\n  window.dispatchEvent(new PopStateEvent('popstate'));\n  setTimeout(() => { (d.container as HTMLElement).append(el('h2', 'Late section', { id: 'late' }), el('div', '', { style: 'block-size:16rem' })); log('section arrived'); }, 800);\n});",
  },
);
