import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A05-F12',
  'Testing and debugging helpers',
  'data-war attributes, getState() and getDiagnostics() describe the layout for tests.',
  {
    setup: ({ s, log, button }) => {
      button('Attributes', () =>
        log(
          `${s.getAttribute('data-war-orientation')} ${s.getAttribute('data-war-sizes')}`,
        ),
      );
      button('Move', () => {
        s.nudge(0, 40);
      });
      button('Diagnostics', () => log(s.getDiagnostics()));
    },
    code: "button('Attributes', () => log(`${s.getAttribute('data-war-orientation')} ${s.getAttribute('data-war-sizes')}`));\nbutton('Move', () => { s.nudge(0, 40); });\nbutton('Diagnostics', () => log(s.getDiagnostics()));",
  },
);
