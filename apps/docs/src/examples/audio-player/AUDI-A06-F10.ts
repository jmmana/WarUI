import { audioPlayerDemo } from '../../lib/audio-player-example.js';

export default audioPlayerDemo(
  'AUDI-A06-F10',
  "Declarative audio element enhancement",
  "A plain audio element inside the tag becomes the player source.",
  {
    props: {},
    run: async ({ s, fake }) => {
      const el = document.createElement('war-audio-player');
      fake(el);
      el.innerHTML = '<audio controls title="Light" src="data:audio/wav;base64,AAAA"></audio>';
      document.body.append(el);
      await el.updateComplete;
      const light = el.querySelector('audio')!;
    },
    code: "const el = document.createElement('war-audio-player');\nfake(el);\nel.innerHTML = '<audio controls title=\"Light\" src=\"data:audio/wav;base64,AAAA\"></audio>';\ndocument.body.append(el);\nawait el.updateComplete;\nconst light = el.querySelector('audio')!;",
  },
);
