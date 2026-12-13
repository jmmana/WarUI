import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A10-F08',
  "SSR with declarative shadow DOM",
  "Server markup reserves the player space before the element upgrades.",
  {
    props: {},
    run: async ({ s, model }) => {
      const html = model.audioPlayerRenderToString({ src: 'a.mp3', variant: 'card', loading: true });
    },
    code: "const html = model.audioPlayerRenderToString({ src: 'a.mp3', variant: 'card', loading: true });",
  },
);
