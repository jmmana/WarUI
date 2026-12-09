import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A14-F15',
  'Theme, Density and RTL Visual Matrix',
  'Flip theme, density and direction on one stepper.',
  {
    setup: ({ s, log, button }) => {
      button('Theme', () => {
        s.theme = s.theme === 'dark' ? 'light' : 'dark';
        log(s.theme);
      });
      button('Density', () => {
        s.density = s.density === 'compact' ? 'spacious' : 'compact';
        log(s.density);
      });
      button('Direction', () => {
        s.dir = s.dir === 'rtl' ? 'ltr' : 'rtl';
        s.requestUpdate();
        log(s.dir);
      });
    },
    code: "button('Theme', () => { s.theme = s.theme === 'dark' ? 'light' : 'dark'; log(s.theme); });\nbutton('Density', () => { s.density = s.density === 'compact' ? 'spacious' : 'compact'; log(s.density); });\nbutton('Direction', () => { s.dir = s.dir === 'rtl' ? 'ltr' : 'rtl'; s.requestUpdate(); log(s.dir); });",
  },
);
