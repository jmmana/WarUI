import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A04-F04',
  'Automatic <video> & <war-video-player> slide playback coordination',
  'Videos on slides that are left are paused. Elements with a pause() method are treated the same way.',
  {
    setup: ({ s, log, button, el }) => {
      s.replaceChildren(
        ...[1, 2, 3].map((i) => {
          const slide = el('div', '', { style: 'min-block-size:8rem' });
          const media = el('video', '', {
            controls: '',
            'aria-label': `Clip ${i}`,
            muted: '',
          }) as HTMLVideoElement;
          const pause = media.pause.bind(media);
          media.pause = () => {
            log(`clip ${i} paused`);
            pause();
          };
          slide.append(el('strong', `Clip slide ${i}`), media);
          return slide;
        }),
      );
      button('Next', () => s.next());
      button('Previous', () => s.prev());
    },
    code: "s.replaceChildren(...[1, 2, 3].map((i) => {\n  const slide = el('div', '', { style: 'min-block-size:8rem' });\n  const media = el('video', '', { controls: '', 'aria-label': `Clip ${i}`, muted: '' }) as HTMLVideoElement;\n  const pause = media.pause.bind(media);\n  media.pause = () => { log(`clip ${i} paused`); pause(); };\n  slide.append(el('strong', `Clip slide ${i}`), media);\n  return slide;\n}));\nbutton('Next', () => s.next());\nbutton('Previous', () => s.prev());",
  },
);
