import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A02-F11',
  'Type detection from address',
  'The type comes from the address, or from your own rules.',
  {
    setup: async ({ s, log, button, picture }) => {
      const { renderWarLightboxSsr } = await import('@warlockcode/warui');
      s.items = [
        { src: picture('By data type', 100), title: 'image' },
        { src: '/manual.pdf', title: 'pdf' },
        { src: '/embed/room-42', title: 'rule' },
      ];
      s.typeRules = [{ pattern: '/embed/', type: 'iframe' }];
      button('Server links', () => log(renderWarLightboxSsr(s.items)));
      button('Types shown', () =>
        log(
          s.items.map(
            (item) =>
              `${item.title}: ${/\.pdf$/.test(item.src ?? '') ? 'document' : s.typeRules!.some((r) => item.src!.includes(r.pattern)) ? 'iframe' : 'image'}`,
          ),
        ),
      );
    },
    code: "const { renderWarLightboxSsr } = await import('@warlockcode/warui');\ns.items = [{ src: picture('By data type', 100), title: 'image' }, { src: '/manual.pdf', title: 'pdf' }, { src: '/embed/room-42', title: 'rule' }];\ns.typeRules = [{ pattern: '/embed/', type: 'iframe' }];\nbutton('Server links', () => log(renderWarLightboxSsr(s.items)));\nbutton('Types shown', () => log(s.items.map((item) => `${item.title}: ${/\\.pdf$/.test(item.src ?? '') ? 'document' : s.typeRules!.some((r) => item.src!.includes(r.pattern)) ? 'iframe' : 'image'}`)));",
  },
);
