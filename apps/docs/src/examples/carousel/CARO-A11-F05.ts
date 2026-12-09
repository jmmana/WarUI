import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A11-F05',
  'Automatic <video> & audio media playback coordination across slides',
  'Leaving a slide calls pause() on its video and audio.',
  {
    setup: ({ s, log, button, el }) => {
      s.replaceChildren(
        ...[1, 2, 3].map((i) => {
          const slide = el('div', '', {
            style: 'padding:1rem;border:1px solid',
          });
          const audio = el('audio', '', {
            controls: '',
            'aria-label': `Track ${i}`,
          }) as HTMLAudioElement;
          const pause = audio.pause.bind(audio);
          audio.pause = () => {
            log(`track ${i} paused`);
            pause();
          };
          slide.append(el('p', `Track ${i}`), audio);
          return slide;
        }),
      );
      button('Next', () => s.next());
    },
    code: "s.replaceChildren(...[1, 2, 3].map((i) => { const slide = el('div', '', { style: 'padding:1rem;border:1px solid' }); const audio = el('audio', '', { controls: '', 'aria-label': `Track ${i}` }) as HTMLAudioElement; const pause = audio.pause.bind(audio); audio.pause = () => { log(`track ${i} paused`); pause(); }; slide.append(el('p', `Track ${i}`), audio); return slide; }));\nbutton('Next', () => s.next());",
  },
);
