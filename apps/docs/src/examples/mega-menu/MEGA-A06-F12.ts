import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A06-F12',
  'Testing and debugging helpers',
  'Ships helpers to open panels, move focus and check items in tests, and a debug view of state, working with common test runners. Helpers need no browser extension.',
  {
    attributes: [['data-testid', 'mega']],
    setup: async (demo) => {
      const { s, log, button, doc } = demo;
      button('getState()', () => log(JSON.stringify(s.getState())));
      button('Open and read the event log', () => {
        s.open('products');
        log(
          s
            .getEventLog()
            .slice(-3)
            .map((e) => e.type)
            .join(', '),
        );
      });
      button('Find by test id', () =>
        log('found: ' + (doc.querySelector('[data-testid=mega]') === s)),
      );
    },
    code: "button('getState()', () => log(JSON.stringify(s.getState())));\nbutton('Open and read the event log', () => { s.open('products'); log(s.getEventLog().slice(-3).map((e) => e.type).join(', ')); });\nbutton('Find by test id', () => log('found: ' + (doc.querySelector('[data-testid=mega]') === s)));",
  },
);
