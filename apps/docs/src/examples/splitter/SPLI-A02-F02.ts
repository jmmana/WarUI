import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A02-F02',
  'Keyboard resizing',
  'Arrow keys move the focused divider, Shift moves faster, Home and End go to the limits.',
  {
    setup: ({ s, log, button }) => {
      const sizes = () =>
        log(
          `${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`,
        );
      const press = (name: string, shiftKey = false) => {
        s.shadowRoot!.querySelector('[role=separator]')!.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: name,
            shiftKey,
            bubbles: true,
            composed: true,
          }),
        );
      };
      for (const [name, shift] of [
        ['ArrowRight', false],
        ['ArrowRight', true],
        ['ArrowLeft', false],
        ['Home', false],
        ['End', false],
      ] as const)
        button(`${shift ? 'Shift+' : ''}${name}`, async () => {
          press(name, shift);
          await s.updateComplete;
          sizes();
        });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\nconst press = (name: string, shiftKey = false) => { s.shadowRoot!.querySelector('[role=separator]')!.dispatchEvent(new KeyboardEvent('keydown', { key: name, shiftKey, bubbles: true, composed: true })); };\nfor (const [name, shift] of [['ArrowRight', false], ['ArrowRight', true], ['ArrowLeft', false], ['Home', false], ['End', false]] as const) button(`${shift ? 'Shift+' : ''}${name}`, async () => { press(name, shift); await s.updateComplete; sizes(); });",
  },
);
