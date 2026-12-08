import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A01-F09',
  'Programmatic API',
  'Methods open, close, move and change items, and events say why.',
  {
    setup: ({ s, button }) => {
      button('next()', () => s.next());
      button('previous()', () => s.previous());
      button('updateItem()', () => s.updateItem(s.index, { title: 'Renamed' }));
      button('close()', () => s.close());
    },
    code: "button('next()', () => s.next());\nbutton('previous()', () => s.previous());\nbutton('updateItem()', () => s.updateItem(s.index, { title: 'Renamed' }));\nbutton('close()', () => s.close());",
  },
);
