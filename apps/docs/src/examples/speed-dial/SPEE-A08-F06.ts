import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A08-F06',
  'Server-Side Rendering (SSR) & hydration mismatch safety (0 CLS)',
  'Static server markup keeps the same size when the element upgrades.',
  {
    setup: async ({ stage, log, el }) => {
      const { renderStaticWarSpeedDial } = await import('@warlockcode/warui');
      const markup = renderStaticWarSpeedDial({
        label: 'Server rendered',
        icon: '+',
      });
      const host = el('div');
      host.innerHTML = markup;
      stage.append(host);
      log(markup);
    },
    code: "const { renderStaticWarSpeedDial } = await import('@warlockcode/warui');\nconst markup = renderStaticWarSpeedDial({ label: 'Server rendered', icon: '+' });\nconst host = el('div');\nhost.innerHTML = markup;\nstage.append(host);\nlog(markup);",
  },
);
