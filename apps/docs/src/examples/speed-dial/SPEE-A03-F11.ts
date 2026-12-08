import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A03-F11',
  'Scroll-container awareness & clean close on scroll (closeOnScroll)',
  'closeOnScroll closes the dial as soon as its container scrolls.',
  {
    setup: ({ d, stage, button, el }) => {
      d.closeOnScroll = true;
      const scroller = el('div', '', {
        style:
          'block-size:12rem;overflow:auto;inline-size:100%;border:1px dashed',
      });
      const tall = el('div', '', {
        style: 'block-size:40rem;padding-block-start:8rem',
      });
      stage.append(scroller);
      scroller.append(tall);
      tall.append(d);
      button('Open', () => d.openDial());
    },
    code: "d.closeOnScroll = true;\nconst scroller = el('div', '', { style: 'block-size:12rem;overflow:auto;inline-size:100%;border:1px dashed' });\nconst tall = el('div', '', { style: 'block-size:40rem;padding-block-start:8rem' });\nstage.append(scroller);\nscroller.append(tall);\ntall.append(d);\nbutton('Open', () => d.openDial());",
  },
);
