import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A04-F07',
  'Server rendering and no-script fallback',
  'Server markup holds real links that work before scripts run.',
  {
    setup: async ({ stage, log, el }) => {
      const { renderWarAnchorSsr } = await import('@warlockcode/warui');
      const markup = renderWarAnchorSsr('Rendered on the server', [
        { id: 'usage', label: 'Usage' },
        { id: 'reference', label: 'Reference' },
      ]);
      const host = el('div', '', { style: 'order:3' });
      host.innerHTML = markup;
      stage.append(host);
      log(markup);
    },
    code: "const { renderWarAnchorSsr } = await import('@warlockcode/warui');\nconst markup = renderWarAnchorSsr('Rendered on the server', [{ id: 'usage', label: 'Usage' }, { id: 'reference', label: 'Reference' }]);\nconst host = el('div', '', { style: 'order:3' });\nhost.innerHTML = markup;\nstage.append(host);\nlog(markup);",
  },
);
