import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A04-F11',
  'Context menu',
  'A right click opens a small menu of actions.',
  {
    attributes: [['context-menu', true]],
    setup: ({ s, stage, button }) => {
      button('Open the menu', () =>
        s
          .shadowRoot!.querySelector('[part=stage]')!
          .dispatchEvent(
            new MouseEvent('contextmenu', {
              clientX: 120,
              clientY: 220,
              cancelable: true,
            }),
          ),
      );
    },
    code: "button('Open the menu', () => s.shadowRoot!.querySelector('[part=stage]')!.dispatchEvent(new MouseEvent('contextmenu', { clientX: 120, clientY: 220, cancelable: true })));",
  },
);
