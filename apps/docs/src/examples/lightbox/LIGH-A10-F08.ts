import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A10-F08',
  'Typed API and events',
  'war-change carries a typed WarLightboxChangeDetail.',
  {
    setup: ({ s, log, button }) => {
      s.addEventListener('war-change', (event) => {
        const { index, item, cause } = (
          event as CustomEvent<
            import('@warlockcode/warui').WarLightboxChangeDetail
          >
        ).detail;
        log(`index ${index}, title ${item.title}, cause ${cause}`);
      });
      button('next()', () => {
        s.open(0);
        s.next();
      });
    },
    code: "s.addEventListener('war-change', (event) => {\n  const { index, item, cause } = (event as CustomEvent<import('@warlockcode/warui').WarLightboxChangeDetail>).detail;\n  log(`index ${index}, title ${item.title}, cause ${cause}`);\n});\nbutton('next()', () => { s.open(0); s.next(); });",
  },
);
