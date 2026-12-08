import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A08-F11',
  'Multi-window, Popout & <iframe> support (ownerDocument)',
  'The dial works in another document, such as a pop-out window or frame.',
  {
    setup: ({ d, stage, log, button, el }) => {
      const frame = el('iframe', '', {
        title: 'second document',
        style: 'inline-size:100%;block-size:10rem',
      }) as HTMLIFrameElement;
      button('Move the dial into a frame', () => {
        stage.append(frame);
        frame.contentDocument?.body.append(d);
        d.openDial();
        log(
          `owner document is the frame: ${d.ownerDocument === frame.contentDocument}`,
        );
      });
    },
    code: "const frame = el('iframe', '', { title: 'second document', style: 'inline-size:100%;block-size:10rem' }) as HTMLIFrameElement;\nbutton('Move the dial into a frame', () => {\n  stage.append(frame);\n  frame.contentDocument?.body.append(d);\n  d.openDial();\n  log(`owner document is the frame: ${d.ownerDocument === frame.contentDocument}`);\n});",
  },
);
