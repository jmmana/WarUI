import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A01-F10',
  'Controlled mode',
  'With controlled, user moves only ask: the application applies war-layout-change.',
  {
    attributes: [['controlled', true]],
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
      s.controlled = true;
      let approve = false;
      s.addEventListener('war-layout-change', (event) => {
        const { layout, cause } = (
          event as CustomEvent<{ layout: { sizes: string[] }; cause: string }>
        ).detail;
        if (cause !== 'api' && approve) s.setSizes(layout.sizes);
      });
      button('Arrow key, app refuses', async () => {
        approve = false;
        press('ArrowRight', true);
        await s.updateComplete;
        sizes();
      });
      button('Arrow key, app accepts', async () => {
        approve = true;
        press('ArrowRight', true);
        await s.updateComplete;
        sizes();
      });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\nconst press = (name: string, shiftKey = false) => { s.shadowRoot!.querySelector('[role=separator]')!.dispatchEvent(new KeyboardEvent('keydown', { key: name, shiftKey, bubbles: true, composed: true })); };\ns.controlled = true;\nlet approve = false;\ns.addEventListener('war-layout-change', (event) => {\n  const { layout, cause } = (event as CustomEvent<{ layout: { sizes: string[] }; cause: string }>).detail;\n  if (cause !== 'api' && approve) s.setSizes(layout.sizes);\n});\nbutton('Arrow key, app refuses', async () => { approve = false; press('ArrowRight', true); await s.updateComplete; sizes(); });\nbutton('Arrow key, app accepts', async () => { approve = true; press('ArrowRight', true); await s.updateComplete; sizes(); });",
  },
);
