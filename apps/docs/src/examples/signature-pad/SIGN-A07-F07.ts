import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A07-F07',
  'Pointer-free alternatives',
  'Keys, typed name and buttons replace every pointer action.',
  {
    setup: ({ s, button }) => {
      const press = (key: string, times = 1) => {
        for (let i = 0; i < times; i++)
          s.shadowRoot!.querySelector('svg')!.dispatchEvent(
            new KeyboardEvent('keydown', { key }),
          );
      };
      button('Draw by keys', () => {
        press(' ');
        press('ArrowRight', 6);
        press(' ');
      });
      button('Type instead', () => {
        s.mode = 'type';
      });
    },
    code: "const press = (key: string, times = 1) => { for (let i = 0; i < times; i++) s.shadowRoot!.querySelector('svg')!.dispatchEvent(new KeyboardEvent('keydown', { key })); };\nbutton('Draw by keys', () => { press(' '); press('ArrowRight', 6); press(' '); });\nbutton('Type instead', () => { s.mode = 'type'; });",
  },
);
