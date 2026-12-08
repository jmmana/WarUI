import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A10-F09',
  'Data adapters',
  'An adapter converts file records while the viewer stays the same.',
  {
    setup: async ({ s, log, button, picture }) => {
      const { warLightboxFileAdapter } = await import('@warlockcode/warui');
      s.adapter = warLightboxFileAdapter as never;
      button('model = file records', () => {
        s.model = [{ url: picture('invoice', 40), name: 'invoice.svg' }];
        s.open(0);
      });
      button('Read model', () =>
        log((s.model as { name: string }[]).map((f) => f.name)),
      );
    },
    code: "const { warLightboxFileAdapter } = await import('@warlockcode/warui');\ns.adapter = warLightboxFileAdapter as never;\nbutton('model = file records', () => { s.model = [{ url: picture('invoice', 40), name: 'invoice.svg' }]; s.open(0); });\nbutton('Read model', () => log((s.model as { name: string }[]).map((f) => f.name)));",
  },
);
