import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A11-F09',
  'Resize and container responsiveness',
  'The card follows the size of its container and window, switching to a sheet when narrow.',
  {
    setup: ({ s, stage, log, button, show }) => {
      show();
      button('Narrow the stage', () => {
        stage.style.maxInlineSize = '18rem';
        s.position();
        log(s.getGeometry().holes[0]);
      });
      button('Phone breakpoint', () => {
        s.mobileBreakpoint = 100000;
        log(`sheet: ${s.isSheet}`);
      });
      button('Wide again', () => {
        stage.style.maxInlineSize = '';
        s.mobileBreakpoint = 600;
      });
    },
    code: "show();\nbutton('Narrow the stage', () => { stage.style.maxInlineSize = '18rem'; s.position(); log(s.getGeometry().holes[0]); });\nbutton('Phone breakpoint', () => { s.mobileBreakpoint = 100000; log(`sheet: ${s.isSheet}`); });\nbutton('Wide again', () => { stage.style.maxInlineSize = ''; s.mobileBreakpoint = 600; });",
  },
);
