import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A08-F07',
  'Server-side rendering and hydration',
  'Server markup shows links and upgrades in place.',
  {
    setup: async ({ stage, log, el }) => {
      const { renderWarAnchorSsr } = await import('@warlockcode/warui');
      const host = el('div', '', { style: 'order:3' });
      host.innerHTML = renderWarAnchorSsr('Hydrated', [
        { id: 'usage', label: 'Usage' },
      ]);
      log(host.innerHTML);
      stage.append(host);
    },
    code: "const { renderWarAnchorSsr } = await import('@warlockcode/warui');\nconst host = el('div', '', { style: 'order:3' });\nhost.innerHTML = renderWarAnchorSsr('Hydrated', [{ id: 'usage', label: 'Usage' }]);\nlog(host.innerHTML);\nstage.append(host);",
  },
);
