import { warMegaMenuExample } from '../../lib/mega-menu-example.js';
import { megaBinding } from '@warlockcode/warui/components/mega-menu/mega-menu-extras.js';

export default warMegaMenuExample(
  'MEGA-A06-F07',
  'Framework wrappers and routing',
  'Each wrapper binds the open panel and the change event in its own idiom; links raise a cancelable war-navigate event for the router.',
  {
    attributes: [],
    setup: (demo) => {
      const { s, log, button, el, stage } = demo;
      void [s, log, button, el, stage];
      for (const fw of ['react', 'angular', 'vue', 'blazor'] as const)
        button(fw, () => {
          const b = megaBinding(fw);
          log(`${b.valueProp} / ${b.changeEvent}: ${b.snippet}`);
        });
      s.addEventListener('war-navigate', () =>
        log('war-navigate (router can intercept)'),
      );
    },
    code: "for (const fw of ['react', 'angular', 'vue', 'blazor'] as const) button(fw, () => { const b = megaBinding(fw); log(`${b.valueProp} / ${b.changeEvent}: ${b.snippet}`); });\n      s.addEventListener('war-navigate', () => log('war-navigate (router can intercept)'));",
  },
);
