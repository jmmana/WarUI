import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A03-F15',
  'Vertical tab text',
  'Side strips can rotate the tab titles to save width.',
  {
    attributes: [
      ['tab-position', 'left'],
      ['vertical-text', true],
    ],
    setup: ({ s, log, button }) => {
      button('Left strip', () => {
        s.tabPosition = 'left';
      });
      button('Toggle vertical text', () => {
        s.verticalText = !s.verticalText;
        log(`verticalText: ${s.verticalText}`);
      });
    },
    code: "button('Left strip', () => { s.tabPosition = 'left'; });\nbutton('Toggle vertical text', () => {\n  s.verticalText = !s.verticalText;\n  log(`verticalText: ${s.verticalText}`);\n});",
  },
);
