import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A05-F06',
  'Share links and permissions',
  'The host sets permissions and share details; tools turn off and the state is shown on the viewer.',
  {
    setup: ({ s, button, log }) => {
      s.tools = 'previous next download print share';
      const set = (
        name: string,
        permissions: object | null,
        expires?: string,
      ) =>
        button(name, () => {
          s.permissions = permissions;
          s.shareInfo = { url: 'https://example.test/share/abc', expires };
          log(`${name}: ${JSON.stringify(permissions)}`);
        });
      set('Full access', null, '2099-01-01');
      set(
        'View only',
        { download: false, print: false, share: false },
        '2099-01-01',
      );
      set('Expired link', { download: false }, '2000-01-01');
    },
    code: "s.permissions = { download: false, print: false };\ns.shareInfo = { url: 'https://example.test/s/1', expires: '2099-01-01' };",
  },
);
